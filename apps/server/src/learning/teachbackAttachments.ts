import { enabled, workflow, taskContext } from '../agentarts/capabilities';
import { createHash } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { TEACHBACK_ATTACHMENT_MAX_BYTES, TEACHBACK_ATTACHMENT_MAX_COUNT, TEACHBACK_ATTACHMENT_MAX_SELECTED_CHARS, teachbackAttachmentErrorMessages } from '@keling/shared';
import type { TeachbackAttachment, TeachbackAttachmentFormat, TeachbackAttachmentInput, TeachbackAttachmentSelection, TeachbackAttachmentSnapshot } from '@keling/shared';
import { AIError } from '../ai/catalog';
import { RetainBackground } from '../services/background';
import { indexPages, LearningError, parseMaterial } from './materials';
import { publicGenerationError } from './generationErrors';
import type { TeachbackAccess } from './teachback';

const MODE = 'TEACHBACK_ATTACHMENT';
const TIMEOUT_MS = 120_000;
const MAX_FILES_PER_SESSION = 30;
const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
const requestId = z.string().min(8).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9_-]+$/).refine(value => !['constructor', 'prototype', '__proto__'].includes(value));
export const teachbackAttachmentInput = z.object({ clientRequestId: requestId, name: z.string().trim().min(1).max(180), format: z.enum(['TEXT','MARKDOWN','PDF','DOCX','PNG','JPEG']), text: z.string().max(100_000).optional(), base64: z.string().max(700_000).optional() }).strict();
export const teachbackAttachmentSelections = z.array(z.object({attachmentId:z.string().regex(/^ta_[a-f0-9]{40}$/),contentHash:z.string().regex(/^[a-f0-9]{64}$/),spanIds:z.array(z.string().regex(/^ta_[a-f0-9]{40}_s\d+$/)).min(1).max(64)}).strict()).max(TEACHBACK_ATTACHMENT_MAX_COUNT);
export type TeachbackFileParser = { formats: ('DOCX'|'PNG'|'JPEG')[]; publicEnabled: boolean; parse: (input: { format: 'DOCX'|'PNG'|'JPEG'; bytes: Buffer; name: string; fileHash: string }, signal: AbortSignal) => Promise<{text:string;parserVersion:string;extraction:'text'|'vision'}> };
let legacyParser: TeachbackFileParser | undefined;
export function registerTeachbackFileParser(value: TeachbackFileParser | undefined) { legacyParser = value; }
function activeParser(): TeachbackFileParser | undefined {
  if (!enabled('attachment')) return legacyParser;
  return {formats:['DOCX','PNG','JPEG'],publicEnabled:process.env.AGENTARTS_ATTACHMENT_PUBLIC==='true',
    async parse({format,bytes},signal) {
      const result = await workflow('attachment',{format,base64:bytes.toString('base64')},signal);
      return z.object({text:z.string().trim().min(1).max(100000),parserVersion:z.string().min(1).max(100),extraction:z.enum(['text','vision'])}).strict().parse(result);
    }};
}
export function teachbackAttachmentCapabilities(guest = true) {
  const fileParser=activeParser();
  return { formats: ['TEXT','MARKDOWN','PDF',...(!guest || fileParser?.publicEnabled ? fileParser?.formats || [] : [])] as TeachbackAttachmentFormat[], maxFileBytes:TEACHBACK_ATTACHMENT_MAX_BYTES,maxAttachments:TEACHBACK_ATTACHMENT_MAX_COUNT,maxSelectedChars:TEACHBACK_ATTACHMENT_MAX_SELECTED_CHARS };
}
const fail = (code:string,message:string,status=400) => new AIError(code,message,status);
const invalid = () => fail('TEACHBACK_ATTACHMENT_INVALID','文件内容与格式不符，请重新选择原文件');

/** Inspect ZIP metadata only; never execute, extract paths, or trust the filename. */
function validateDocx(bytes:Buffer) {
  if (bytes.readUInt32LE(0)!==0x04034b50) throw invalid();
  let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(bytes.readUInt32LE(i)===0x06054b50){end=i;break;}
  if(end<0||bytes.readUInt16LE(end+4)!==0||bytes.readUInt16LE(end+6)!==0)throw invalid();
  const count=bytes.readUInt16LE(end+10),size=bytes.readUInt32LE(end+12),offset=bytes.readUInt32LE(end+16);
  if(!count||count>1000||offset+size>end)throw invalid();
  let cursor=offset,total=0;const names=new Set<string>();
  for(let n=0;n<count;n++){
    if(cursor+46>end||bytes.readUInt32LE(cursor)!==0x02014b50)throw invalid();
    const flags=bytes.readUInt16LE(cursor+8),length=bytes.readUInt16LE(cursor+28),extra=bytes.readUInt16LE(cursor+30),comment=bytes.readUInt16LE(cursor+32);
    if(cursor+46+length+extra+comment>end||flags&1)throw invalid();
    const name=bytes.subarray(cursor+46,cursor+46+length).toString('utf8');
    if(name.includes('..')||name.startsWith('/')||name.includes('\\')||/vbaProject|\.exe$/i.test(name))throw invalid();
    total+=bytes.readUInt32LE(cursor+24);if(total>20*1024*1024)throw fail('TEACHBACK_ATTACHMENT_TOO_LARGE','文档展开后过大，请按章节拆分');
    names.add(name);cursor+=46+length+extra+comment;
  }
  if(!names.has('[Content_Types].xml')||!names.has('word/document.xml'))throw invalid();
}

export function decodeTeachbackFile(raw:unknown) {
  const input=teachbackAttachmentInput.parse(raw);
  let bytes:Buffer;
  if(input.format==='TEXT'||input.format==='MARKDOWN'){
    if(typeof input.text!=='string'||!input.text.trim()||input.base64!==undefined)throw invalid();
    bytes=Buffer.from(input.text,'utf8');
  }else{
    if(input.text!==undefined||!input.base64||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(input.base64))throw invalid();
    bytes=Buffer.from(input.base64,'base64');
    if(!bytes.length||bytes.toString('base64')!==input.base64)throw invalid();
  }
  if(bytes.length>TEACHBACK_ATTACHMENT_MAX_BYTES)throw fail('TEACHBACK_ATTACHMENT_TOO_LARGE','每份文件最多 512 KiB，请压缩图片或按章节拆分');
  if(input.format==='PDF'&&!bytes.subarray(0,5).equals(Buffer.from('%PDF-')))throw invalid();
  if(input.format==='DOCX'){if(bytes.length<22)throw invalid();validateDocx(bytes);}
  if(input.format==='PNG'){
    if(bytes.length<33||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||bytes.toString('ascii',12,16)!=='IHDR')throw invalid();
    const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);if(!w||!h||w*h>20_000_000)throw fail('TEACHBACK_ATTACHMENT_TOO_LARGE','图片像素过多，请缩小后重新选择');
  }
  if(input.format==='JPEG'){
    if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)throw invalid();
    let cursor=2,found=false;
    while(cursor+4<=bytes.length){
      if(bytes[cursor++]!==255)throw invalid();while(bytes[cursor]===255)cursor++;
      const marker=bytes[cursor++];if(marker===0xda||marker===0xd9)break;if(marker===1||marker>=0xd0&&marker<=0xd7)continue;
      if(cursor+2>bytes.length)throw invalid();const length=bytes.readUInt16BE(cursor);if(length<2||cursor+length>bytes.length)throw invalid();
      if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){
        if(length<8)throw invalid();const w=bytes.readUInt16BE(cursor+5),h=bytes.readUInt16BE(cursor+3);if(!w||!h||w*h>20_000_000)throw fail('TEACHBACK_ATTACHMENT_TOO_LARGE','图片像素过多，请缩小后重新选择');found=true;
      }cursor+=length;
    }if(!found)throw invalid();
  }
  return {input,bytes,fileHash:hash(bytes)};
}

type StoredAttachment={schema:1;requestHash:string;attachment:TeachbackAttachment;input:TeachbackAttachmentInput};
type Authorization=(sessionId:string,access:TeachbackAccess,write:boolean)=>Promise<{owner:string}>;
const active=new Map<string,AbortController>();
function publicError(error:unknown):{code:string;message:string}{
  if(error instanceof LearningError){
    const messages:Record<string,string>={NO_TEXT:'未读到可用文字；扫描 PDF 请改为图片上传，或先转成文字 PDF',PDF_TIMEOUT:'PDF 解析超时，请拆分文件后重试',PDF_PARSE_FAILED:'PDF 无法解析，请检查是否加密或损坏',CONTENT_TOO_LARGE:'提取文字超过 10 万字元，请按章节拆分'};
    if(messages[error.code])return {code:error.code,message:messages[error.code]};
  }
  const explicit=error&&typeof error==='object'&&'code'in error&&typeof error.code==='string'?error.code:'';
  if(Object.prototype.hasOwnProperty.call(teachbackAttachmentErrorMessages,explicit))return {code:explicit,message:teachbackAttachmentErrorMessages[explicit]};
  const code=publicGenerationError(error).code;
  if(Object.prototype.hasOwnProperty.call(teachbackAttachmentErrorMessages,code))return {code,message:teachbackAttachmentErrorMessages[code]};
  const messages:Record<string,string>={NOT_CONFIGURED:'当前文件读取能力尚未配置，可先使用 TXT、Markdown 或文字 PDF',MODEL_NOT_ALLOWED:'当前读取模型未启用或不支持此文件，请联系维护者',TIMEOUT:'文件读取超时，文件已保留，请重新发起解析',CANCELLED:'已停止解析，文件已保留',RATE_LIMITED:'文件读取请求较频繁，请稍后重试',PROVIDER_LIMIT:'文件读取服务限制了这次请求，请稍后重试或联系维护者检查限额',PROVIDER_AUTH:'文件读取服务拒绝访问，请联系维护者检查授权',AUTH_REQUIRED:'读取此文件需要登录，请登录后继续',NETWORK:'文件读取服务连接失败，请稍后重试',PROVIDER_ERROR:'文件读取服务返回异常，具体原因尚不能确定，请稍后重试',EMPTY_RESPONSE:'文件读取服务返回了空结果，未作为教学依据，请重新解析',INCOMPLETE:'文件读取结果不完整，未作为教学依据，请缩小文件后重试',RESPONSE_TOO_LARGE:'文件读取结果超过处理范围，请按章节拆分'};
  if(messages[code])return {code,message:messages[code]};
  return {code:'TEACHBACK_ATTACHMENT_PARSE_FAILED',message:'未能可靠读取这份文件，请检查文件或改用文字内容；未将其作为教学依据'};
}
/** Adapter boundary: reconstruct fixed explanations; never forward upstream messages or file text. */
export function publicTeachbackAttachmentError(error:unknown):AIError{
  const safe=publicError(error),status=safe.code==='TIMEOUT'?504:['PROVIDER_LIMIT','RATE_LIMITED'].includes(safe.code)?429:safe.code==='AUTH_REQUIRED'?401:safe.code==='CANCELLED'?409:422;
  return new AIError(safe.code,safe.message,status);
}

export class TeachbackAttachmentService {
  constructor(private db:PrismaClient,private authorize:Authorization,private retain:RetainBackground){}
  private async row(sessionId:string,id:string,access:TeachbackAccess){
    const {owner}=await this.authorize(sessionId,access,false);
    const row=await this.db.agentRun.findFirst({where:{id,mode:MODE,userId:owner,courseId:sessionId}});
    if(!row)throw fail('NOT_FOUND','附件不存在或无权访问',404);
    return row;
  }
  async create(sessionId:string,raw:unknown,access:TeachbackAccess){
    const {owner}=await this.authorize(sessionId,access,true),{input,bytes,fileHash}=decodeTeachbackFile(raw);
    const id='ta_'+hash(sessionId+'|'+input.clientRequestId).slice(0,40),requestHash=hash(JSON.stringify({name:input.name,format:input.format,fileHash}));
    const attachment:TeachbackAttachment={id,sessionId,name:input.name,format:input.format,status:'PARSING',fileHash,byteLength:bytes.length,spans:[],warnings:[],createdAt:new Date().toISOString()};
    const stored:StoredAttachment={schema:1,requestHash,attachment,input};
    const existing=await this.db.$transaction(async tx=>{
      // The parent row serializes quota/idempotency across workers, including guests.
      const locked=await tx.$executeRaw`UPDATE "AgentRun" SET "id" = "id" WHERE "id" = ${sessionId} AND "userId" = ${owner} AND "mode" = 'LEARNING_PLANET_TEACHBACK'`;
      if(!locked)throw fail('NOT_FOUND','教学档案不存在或无权访问',404);
      const old=await tx.agentRun.findFirst({where:{id,mode:MODE,userId:owner,courseId:sessionId}});
      if(old){const value=JSON.parse(old.result) as StoredAttachment;if(value.requestHash!==requestHash)throw fail('TEACHBACK_CONFLICT','同一次附件请求的内容已改变，请重新提交',409);return value.attachment;}
      if(await tx.agentRun.count({where:{mode:MODE,userId:owner,courseId:sessionId}})>=MAX_FILES_PER_SESSION)throw fail('TEACHBACK_ATTACHMENT_LIMIT','本档案最多保留 30 份附件，请另开教学档案',409);
      await tx.agentRun.create({data:{id,userId:owner,courseId:sessionId,goal:'教学附件',mode:MODE,startDate:'',examDate:'',dailyMinutes:0,status:'PARSING',result:JSON.stringify(stored),toolTokenHash:'',expiresAt:new Date(Date.now()+TIMEOUT_MS)}});
      return null;
    },{maxWait:10000,timeout:10000});
    if(existing)return {attachment:existing};
    const controller=new AbortController();active.set(id,controller);
    this.retain(taskContext.run(id,()=>this.parse(stored,owner,bytes,access,controller)).catch(()=>console.error({event:'TEACHBACK_ATTACHMENT_PERSIST_FAILED',attachmentId:id})));
    return {attachment};
  }
  private async parse(stored:StoredAttachment,owner:string,bytes:Buffer,access:TeachbackAccess,controller:AbortController){
    const attachment=structuredClone(stored.attachment);let timer:ReturnType<typeof setTimeout>|undefined;
    try{
      const parse=async()=>{
        if(['TEXT','MARKDOWN','PDF'].includes(attachment.format)){
          const parsed=await parseMaterial({title:attachment.name.slice(0,120),sourceName:attachment.name,format:attachment.format,...(attachment.format==='PDF'?{pdfBase64:bytes.toString('base64')}:{text:stored.input.text})});
          return {...parsed,extraction:'text' as const};
        }
        const provider=activeParser();
        if(!provider||!provider.formats.includes(attachment.format as 'DOCX'|'PNG'|'JPEG')||!access.userId&&!provider.publicEnabled)throw fail('TEACHBACK_ATTACHMENT_UNSUPPORTED','当前文件读取能力不可用',503);
        const output=await provider.parse({format:attachment.format as 'DOCX'|'PNG'|'JPEG',bytes,name:attachment.name,fileHash:attachment.fileHash},controller.signal);
        const result=z.object({text:z.string().min(1).max(100_000),parserVersion:z.string().min(1).max(100),extraction:z.enum(['text','vision'])}).strict().parse(output);
        const expected=attachment.format==='DOCX'?'text':'vision';if(result.extraction!==expected)throw invalid();
        return {...indexPages([result.text],'TEXT'),parserVersion:result.parserVersion,extraction:result.extraction,warnings:result.extraction==='vision'?['这是模型从图片提取的文字与图示描述，请对照原图核对；无法辨认的部分不作为已确认事实']:['文档表格、公式与多栏顺序可能需要对照原文件核对']};
      };
      const parsed=await Promise.race([parse(),new Promise<never>((_,reject)=>{timer=setTimeout(()=>{controller.abort(new DOMException('Timed out','TimeoutError'));reject(fail('TIMEOUT','解析超时',504));},TIMEOUT_MS);})]);
      attachment.status='READY';attachment.content=parsed.content;attachment.contentHash=parsed.contentHash;attachment.parserVersion=parsed.parserVersion;attachment.extraction=parsed.extraction;attachment.warnings=parsed.warnings;
      attachment.spans=parsed.spans.map(span=>({id:attachment.id+'_s'+span.ordinal,ordinal:span.ordinal,page:span.page,startUtf16:span.startUtf16,endUtf16:span.endUtf16,textHash:span.textHash}));
    }catch(error){attachment.status='FAILED';attachment.error=publicError(error);}
    finally{if(timer)clearTimeout(timer);active.delete(attachment.id);}
    attachment.completedAt=new Date().toISOString();
    await this.db.agentRun.updateMany({where:{id:attachment.id,mode:MODE,userId:owner,status:'PARSING'},data:{status:attachment.status,result:JSON.stringify({...stored,attachment})}});
  }
  async get(sessionId:string,id:string,access:TeachbackAccess){
    const row=await this.row(sessionId,id,access),stored=JSON.parse(row.result) as StoredAttachment;
    if(row.status==='PARSING'&&row.expiresAt.getTime()<=Date.now()){
      stored.attachment.status='FAILED';stored.attachment.error=publicError(fail('TIMEOUT','解析超时'));stored.attachment.completedAt=new Date().toISOString();
      await this.db.agentRun.updateMany({where:{id:row.id,result:row.result,status:'PARSING'},data:{status:'FAILED',result:JSON.stringify(stored)}});active.get(id)?.abort();return this.get(sessionId,id,access);
    }return {attachment:stored.attachment};
  }
  async list(sessionId:string,access:TeachbackAccess){
    const {owner}=await this.authorize(sessionId,access,false);const rows=await this.db.agentRun.findMany({where:{mode:MODE,userId:owner,courseId:sessionId},orderBy:{createdAt:'asc'},take:MAX_FILES_PER_SESSION});
    return {attachments:await Promise.all(rows.map(async row=>(await this.get(sessionId,row.id,access)).attachment))};
  }
  async cancel(sessionId:string,id:string,access:TeachbackAccess){
    const row=await this.row(sessionId,id,access),stored=JSON.parse(row.result) as StoredAttachment;
    if(stored.attachment.status!=='PARSING')return {attachment:stored.attachment};
    stored.attachment.status='CANCELLED';stored.attachment.error=publicError(fail('CANCELLED','已停止'));stored.attachment.completedAt=new Date().toISOString();
    await this.db.agentRun.updateMany({where:{id:row.id,result:row.result,status:'PARSING'},data:{status:'CANCELLED',result:JSON.stringify(stored)}});active.get(id)?.abort();return this.get(sessionId,id,access);
  }
  async freeze(sessionId:string,selections:TeachbackAttachmentSelection[],access:TeachbackAccess):Promise<TeachbackAttachmentSnapshot[]>{
    if(new Set(selections.map(value=>value.attachmentId)).size!==selections.length)throw fail('TEACHBACK_ATTACHMENT_SELECTION_INVALID','附件选择重复，请重新选择',400);
    const snapshots:TeachbackAttachmentSnapshot[]=[];let total=0;
    for(const selection of selections){
      const {attachment}=await this.get(sessionId,selection.attachmentId,access);
      if(attachment.status!=='READY')throw fail('TEACHBACK_ATTACHMENT_NOT_READY','请等附件读取完成并预览后再发送讲解',409);
      if(attachment.contentHash!==selection.contentHash||!attachment.content||!attachment.parserVersion||!attachment.extraction||!selection.spanIds.length||new Set(selection.spanIds).size!==selection.spanIds.length)throw fail('TEACHBACK_ATTACHMENT_SELECTION_INVALID','附件版本或片段已改变，请重新预览选择',409);
      const spans=selection.spanIds.map(id=>{
        const span=attachment.spans.find(value=>value.id===id);if(!span)throw fail('TEACHBACK_ATTACHMENT_SELECTION_INVALID','所选片段不属于这份附件',400);
        const text=attachment.content!.slice(span.startUtf16,span.endUtf16);if(hash(text)!==span.textHash)throw fail('TEACHBACK_ATTACHMENT_SELECTION_INVALID','附件片段校验未通过，请重新读取',409);
        total+=text.length;return {id:span.id,page:span.page,text,textHash:span.textHash};
      });
      if(total>TEACHBACK_ATTACHMENT_MAX_SELECTED_CHARS||selections.length>TEACHBACK_ATTACHMENT_MAX_COUNT)throw fail('TEACHBACK_ATTACHMENT_SELECTION_LIMIT','每次最多选 3 份附件、合计 6000 字元，请缩小本次讲解范围',400);
      snapshots.push({attachmentId:attachment.id,name:attachment.name,format:attachment.format,fileHash:attachment.fileHash,contentHash:attachment.contentHash,parserVersion:attachment.parserVersion,extraction:attachment.extraction,spans,warnings:attachment.warnings});
    }return snapshots;
  }
}
