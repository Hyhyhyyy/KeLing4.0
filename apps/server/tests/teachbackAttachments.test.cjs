const {test}=require('node:test');
const assert=require('node:assert/strict');
const {randomUUID,createHash}=require('node:crypto');
const {PrismaClient}=require('@prisma/client');
const {TeachbackService}=require('../src/learning/teachback');
const {decodeTeachbackFile,registerTeachbackFileParser,teachbackAttachmentCapabilities,publicTeachbackAttachmentError}=require('../src/learning/teachbackAttachments');
const {teachbackMessages,validateTeachbackOutput}=require('../src/learning/teachbackModel');
if(process.env.NODE_ENV!=='test'||!/^file:.*keling-tests-/.test(process.env.DATABASE_URL||''))throw new Error('Use isolated SQLite runner');
const digest=value=>createHash('sha256').update(value).digest('hex');
const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aH2kAAAAASUVORK5CYII=';
const textFile=(text='附件说明：整体平均分成四份。')=>({clientRequestId:randomUUID(),name:'参考.md',format:'MARKDOWN',text});
function feedback(input){const t=input.session.turns.find(t=>t.id===input.turnId);return {reflection:'我听到你在说明平均分，但还想弄清理由。',question:'为什么必须平均分？',focus:'reasoning',sourceIds:[],evidence:[{kind:'student',id:t.id,quote:t.studentText},...(t.attachments||[]).map(file=>({kind:'attachment',id:file.spans[0].id,quote:file.spans[0].text.slice(0,40)}))]};}
async function fixture(fn){
  const db=new PrismaClient(),userId=randomUUID(),other=randomUUID(),pending=[],calls=[];
  try{
    for(const id of [userId,other])await db.user.create({data:{id,email:id+'@attachments.test',passwordHash:'synthetic'}});
    const course=await db.course.create({data:{userId,name:'分数',code:'TEST',teacher:'测试'}}),node=await db.knowledgeNode.create({data:{courseId:course.id,name:'整体与平均分',description:'分数表示把整体平均分成若干份后的一份或几份。'}});
    const service=new TeachbackService(db,async input=>{calls.push(input);return feedback(input);},p=>pending.push(p));
    const create=async()=> (await service.create({courseId:course.id,nodeId:node.id,clientRequestId:randomUUID()},{userId})).session;
    const drain=async()=>{while(pending.length)await pending.shift();};
    const session=await create(),access={userId};
    const upload=async(raw=textFile())=>{const r=await service.attachments.create(session.id,raw,access);await drain();return (await service.attachments.get(session.id,r.attachment.id,access)).attachment;};
    await fn({db,userId,other,course,node,service,create,session,access,drain,upload,calls});await drain();
  }finally{registerTeachbackFileParser(undefined);await db.agentRun.deleteMany({where:{userId:{in:['teachback:user:'+userId,'teachback:user:'+other]}}});await db.user.deleteMany({where:{id:{in:[userId,other]}}});await db.$disconnect();}
}
const selection=a=>({attachmentId:a.id,contentHash:a.contentHash,spanIds:a.spans.map(s=>s.id)});

test('file decoder verifies real formats, byte budget, strict base64 and bounded image dimensions',()=>{
  assert.equal(decodeTeachbackFile(textFile('中文😀')).fileHash,digest(Buffer.from('中文😀')));
  assert.equal(decodeTeachbackFile({clientRequestId:randomUUID(),name:'图.png',format:'PNG',base64:png}).bytes.length,68);
  for(const raw of [{...textFile(),base64:png},{...textFile(),format:'PDF',text:undefined,base64:png},{...textFile(),format:'PNG',text:undefined,base64:'data:image/png;base64,'+png},{...textFile(),format:'DOCX',text:undefined,base64:Buffer.from('not docx').toString('base64')}])assert.throws(()=>decodeTeachbackFile(raw));
  const huge=Buffer.from(png,'base64');huge.writeUInt32BE(30000000,16);assert.throws(()=>decodeTeachbackFile({clientRequestId:randomUUID(),name:'large.png',format:'PNG',base64:huge.toString('base64')}),e=>e.code==='TEACHBACK_ATTACHMENT_TOO_LARGE');
  assert.throws(()=>decodeTeachbackFile(textFile('😀'.repeat(140000))));
});

test('capabilities only advertise registered formats allowed for this access mode',()=>{
  registerTeachbackFileParser(undefined);assert.deepEqual(teachbackAttachmentCapabilities().formats,['TEXT','MARKDOWN','PDF']);
  registerTeachbackFileParser({formats:['PNG'],publicEnabled:false,parse:async()=>{throw Error('unused');}});
  assert.deepEqual(teachbackAttachmentCapabilities().formats,['TEXT','MARKDOWN','PDF']);assert.ok(teachbackAttachmentCapabilities(false).formats.includes('PNG'));registerTeachbackFileParser(undefined);
});

test('file errors retain known provider, timeout, format and no-text distinctions without exposing messages',()=>{
  const cases=[[{status:429},'PROVIDER_LIMIT'],[{status:401},'PROVIDER_AUTH'],[{code:'AUTH_REQUIRED',status:401},'AUTH_REQUIRED'],[{code:'RATE_LIMITED',status:429},'RATE_LIMITED'],[{code:'ECONNRESET'},'NETWORK'],[new DOMException('PRIVATE','TimeoutError'),'TIMEOUT'],[new DOMException('PRIVATE','AbortError'),'CANCELLED'],[new SyntaxError('PRIVATE'),'INVALID_RESPONSE'],[{code:'NO_TEXT'},'NO_TEXT'],[{code:'CONTENT_TOO_LARGE'},'CONTENT_TOO_LARGE'],[{status:503},'PROVIDER_ERROR'],[new Error('PRIVATE token=SECRET'),'TEACHBACK_ATTACHMENT_PARSE_FAILED']];
  for(const [input,code] of cases){const error=publicTeachbackAttachmentError(input);assert.equal(error.code,code);assert.ok(!error.message.includes('PRIVATE'));assert.ok(!JSON.stringify(error).includes('SECRET'));}
});

test('parsed references are isolated, idempotent, selectable and do not advance the teaching session',()=>fixture(async f=>{
  const raw=textFile('第一段😀说明。\n\n第二段用于对照。'),a=await f.upload(raw);
  assert.equal(a.status,'READY');assert.equal(a.spans.length,2);assert.equal(a.contentHash,digest(a.content));assert.equal(a.spans[0].textHash,digest(a.content.slice(a.spans[0].startUtf16,a.spans[0].endUtf16)));
  assert.equal((await f.service.get(f.session.id,f.access)).session.version,1);assert.equal(f.calls.length,0);
  assert.equal((await f.service.attachments.create(f.session.id,raw,f.access)).attachment.id,a.id);
  await assert.rejects(f.service.attachments.create(f.session.id,{...raw,text:'改变'},f.access),e=>e.code==='TEACHBACK_CONFLICT');
  await assert.rejects(f.service.attachments.get(f.session.id,a.id,{userId:f.other}),e=>e.code==='NOT_FOUND');
  const second=await f.create();await assert.rejects(f.service.attachments.get(second.id,a.id,f.access),e=>e.code==='NOT_FOUND');
  assert.equal((await f.service.attachments.list(f.session.id,f.access)).attachments.length,1);
  assert.equal(await f.db.materialVersion.count({where:{userId:f.userId}}),0);assert.equal(await f.db.note.count({where:{userId:f.userId}}),0);
  const row=await f.db.agentRun.findUnique({where:{id:a.id}});assert.equal(JSON.parse(row.result).input.text,raw.text);assert.equal(a.input,undefined);
}));

test('turn freezes only selected spans and retains student text, source identity and reference use separately',()=>fixture(async f=>{
  const a=await f.upload(textFile('参考内容第一段。\n\n未选内容不应传入模型。'));
  const input={clientRequestId:randomUUID(),expectedVersion:1,text:'这是我自己的解释。',usedNotes:false,attachments:[{attachmentId:a.id,contentHash:a.contentHash,spanIds:[a.spans[0].id]}]};
  await f.service.turn(f.session.id,input,f.access);await f.drain();
  const session=(await f.service.get(f.session.id,f.access)).session,t=session.turns[0];
  assert.equal(t.studentText,input.text);assert.equal(t.usedNotes,true);assert.equal(t.attachments[0].spans[0].text,'参考内容第一段。');assert.equal(t.attachments[0].spans.length,1);assert.equal(session.source.fingerprint,f.session.source.fingerprint);
  const model=teachbackMessages(f.calls[0])[1].content;assert.ok(model.includes('参考内容第一段'));assert.ok(!model.includes('未选内容'));
  assert.equal((await f.service.turn(f.session.id,input,f.access)).session.turns.length,1);
  await assert.rejects(f.service.turn(f.session.id,{...input,attachments:[]},f.access),e=>e.code==='TEACHBACK_CONFLICT');
  const output=feedback(f.calls[0]);output.evidence.push({kind:'attachment',id:a.spans[0].id,quote:'参考内容第一段'});assert.deepEqual(validateTeachbackOutput(output,f.calls[0]),output);
  output.evidence[1].id=a.spans[1].id;assert.throws(()=>validateTeachbackOutput(output,f.calls[0]),e=>e.diagnostic.reason==='EVIDENCE_REFERENCE_INVALID');
  assert.equal((await f.db.course.findUnique({where:{id:f.course.id}})).totalStudyMinutes,0);
}));

test('selection rejects stale hashes, forged spans, duplicates and over-budget full documents',()=>fixture(async f=>{
  const a=await f.upload(textFile('甲'.repeat(7000)));
  for(const s of [{...selection(a),contentHash:'0'.repeat(64)},{...selection(a),spanIds:[a.id+'_s999']},{...selection(a),spanIds:[a.spans[0].id,a.spans[0].id]}])await assert.rejects(f.service.attachments.freeze(f.session.id,[s],f.access),e=>e.code==='TEACHBACK_ATTACHMENT_SELECTION_INVALID');
  await assert.rejects(f.service.attachments.freeze(f.session.id,[selection(a)],f.access),e=>e.code==='TEACHBACK_ATTACHMENT_SELECTION_LIMIT');
  assert.equal((await f.service.attachments.freeze(f.session.id,[{...selection(a),spanIds:[a.spans[0].id]}],f.access))[0].spans[0].text.length,1600);
  await assert.rejects(f.service.attachments.freeze(f.session.id,[selection(a),selection(a)],f.access),e=>e.code==='TEACHBACK_ATTACHMENT_SELECTION_INVALID');
}));

test('pending and cancelled image reads cannot be submitted or overwritten by late parser success',()=>fixture(async f=>{
  let release;const entered=new Promise(resolve=>registerTeachbackFileParser({formats:['PNG'],publicEnabled:true,parse:()=>new Promise(r=>{release=()=>r({text:'确切图示转写',parserVersion:'synthetic',extraction:'vision'});resolve();})}));
  const {attachment}=await f.service.attachments.create(f.session.id,{clientRequestId:randomUUID(),name:'示意.png',format:'PNG',base64:png},f.access);await entered;
  await assert.rejects(f.service.attachments.freeze(f.session.id,[{attachmentId:attachment.id,contentHash:'0'.repeat(64),spanIds:[attachment.id+'_s0']}],f.access),e=>e.code==='TEACHBACK_ATTACHMENT_NOT_READY');
  assert.equal((await f.service.attachments.cancel(f.session.id,attachment.id,f.access)).attachment.status,'CANCELLED');release();await f.drain();
  const result=(await f.service.attachments.get(f.session.id,attachment.id,f.access)).attachment;assert.equal(result.status,'CANCELLED');assert.equal(result.content,undefined);assert.equal(f.calls.length,0);
  assert.equal((await f.service.attachments.cancel(f.session.id,attachment.id,f.access)).attachment.status,'CANCELLED');
}));

test('unsupported and broken file readers preserve the input but expose only safe fixed reasons',()=>fixture(async f=>{
  const raw={clientRequestId:randomUUID(),name:'示意.png',format:'PNG',base64:png};
  let a=await f.upload(raw);assert.equal(a.status,'FAILED');assert.equal(a.error.code,'TEACHBACK_ATTACHMENT_UNSUPPORTED');
  registerTeachbackFileParser({formats:['PNG'],publicEnabled:true,parse:async()=>{throw Error('SECRET https://private.invalid/?token=unsafe');}});
  a=await f.upload({...raw,clientRequestId:randomUUID()});assert.equal(a.status,'FAILED');assert.equal(a.error.code,'TEACHBACK_ATTACHMENT_PARSE_FAILED');assert.ok(!JSON.stringify(a).includes('SECRET'));assert.ok(!JSON.stringify(a).includes('unsafe'));
  assert.equal(JSON.parse((await f.db.agentRun.findUnique({where:{id:a.id}})).result).input.base64,png);
  assert.equal((await f.service.get(f.session.id,f.access)).session.phase,'explain');
}));

test('image extraction is marked as fallible reference text and quote validation never upgrades it to student evidence',()=>fixture(async f=>{
  registerTeachbackFileParser({formats:['PNG'],publicEnabled:true,parse:async()=>({text:'图中是三个等大的格子。',parserVersion:'synthetic-vision',extraction:'vision'})});
  const a=await f.upload({clientRequestId:randomUUID(),name:'示意.png',format:'PNG',base64:png});assert.equal(a.extraction,'vision');assert.ok(a.warnings[0].includes('对照原图'));
  await f.service.turn(f.session.id,{clientRequestId:randomUUID(),expectedVersion:1,text:'我还没理解图里的关系。',usedNotes:false,attachments:[selection(a)]},f.access);await f.drain();
  const input=f.calls[0],o=feedback(input);o.evidence=[{kind:'attachment',id:a.spans[0].id,quote:'三个等大的格子'}];assert.throws(()=>validateTeachbackOutput(o,input),e=>e.diagnostic.reason==='CURRENT_STUDENT_EVIDENCE_MISSING');
  o.evidence=[{kind:'student',id:input.turnId,quote:'图中是三个等大的格子。'}];assert.throws(()=>validateTeachbackOutput(o,input),e=>e.diagnostic.reason==='QUOTE_MISMATCH');
}));

test('attachments cannot replace canonical node grounding in a demonstrated assessment',()=>{
  const student='这是学生自己的解释。',span={id:'attachment_span',text:'这是文件给出的完整答案。'},source={node:{id:'n1',name:'概念',description:'节点定义'},lesson:'节点定义',sources:[]};
  const turns=['explain','clarify','transfer'].map((phase,i)=>({id:'t'+i,round:1,phase,status:i===2?'RUNNING':'SUCCEEDED',studentText:student,usedNotes:true,attachments:[{spans:[span]}]}));
  const input={session:{regionId:'r1',source,turns},context:{},turnId:'t2'},evidence=[{kind:'student',id:'t2',quote:student},{kind:'attachment',id:span.id,quote:span.text}];
  const output={reflection:'我先复述已听到的关系。',question:'',focus:'transfer',sourceIds:[],evidence,review:{explained:[],needsClarification:[],transfer:[],nextStep:'继续核对边界'},nodeAssessment:{nodeId:'n1',verdict:'demonstrated',reason:'合成测试',criteria:['concept','reasoning','transfer'].map((kind,i)=>({kind,supported:true,reason:'合成',evidence:[{kind:'student',id:'t'+i,quote:student},{kind:'attachment',id:span.id,quote:span.text}]}))}};
  assert.throws(()=>validateTeachbackOutput(output,input),e=>e.diagnostic.reason==='CRITERION_GROUNDING_MISSING');
  for(const criterion of output.nodeAssessment.criteria)criterion.evidence.push({kind:'node',id:'n1',quote:'节点定义'});
  assert.deepEqual(validateTeachbackOutput(output,input),output);
});

test('material changes do not retroactively rewrite attachment snapshots and stop new attachment submission',()=>fixture(async f=>{
  const a=await f.upload();await f.db.knowledgeNode.update({where:{id:f.node.id},data:{description:'变更后的实质定义'}});
  assert.equal((await f.service.attachments.get(f.session.id,a.id,f.access)).attachment.content,a.content);
  await assert.rejects(f.service.attachments.create(f.session.id,textFile(),f.access),e=>e.code==='TEACHBACK_STALE_SOURCE');
  await assert.rejects(f.service.turn(f.session.id,{clientRequestId:randomUUID(),expectedVersion:1,text:'旧讲解',usedNotes:false,attachments:[selection(a)]},f.access),e=>e.code==='TEACHBACK_STALE_SOURCE');
}));

test('session quota is atomic for concurrent uploads and existing request receipts remain readable',()=>fixture(async f=>{
  const raw=textFile(),first=await f.upload(raw),row=await f.db.agentRun.findUnique({where:{id:first.id}});
  for(let i=0;i<28;i++)await f.db.agentRun.create({data:{...row,id:'ta_'+digest('quota-'+i+f.session.id).slice(0,40)}});
  const results=await Promise.allSettled([f.service.attachments.create(f.session.id,textFile('甲'),f.access),f.service.attachments.create(f.session.id,textFile('乙'),f.access)]);await f.drain();
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1);assert.equal(results.find(x=>x.status==='rejected').reason.code,'TEACHBACK_ATTACHMENT_LIMIT');
  assert.equal(await f.db.agentRun.count({where:{courseId:f.session.id,mode:'TEACHBACK_ATTACHMENT'}}),30);
  assert.equal((await f.service.attachments.create(f.session.id,raw,f.access)).attachment.id,first.id);
}));

test('guest attachments require the original signed-preview session token and cannot cross sessions',()=>fixture(async f=>{
  const {validatePlanetDraft}=require('@keling/shared'),jwt=require('jsonwebtoken');
  const draft=validatePlanetDraft({id:randomUUID(),subject:'分数',level:'入门',goal:'解释关系',title:'合成星球',story:'仅用于合同测试',planetStyleIndex:1,reviewStatus:'UNREVIEWED',generatedBy:{providerId:'test',model:'synthetic',at:new Date().toISOString()},regions:[1,2,3].map(i=>({id:'r'+i,title:'区域'+i,description:'合成',prerequisiteIds:[],estimatedMinutes:10,lesson:'分数须先平均分整体。',objectives:['平均分'],questions:[{id:'q'+i,prompt:'合成题',options:['甲','乙','丙','丁'],answerIndex:0,explanation:'合成解释'}]}))});
  const draftToken=jwt.sign({hash:digest(JSON.stringify(draft)),owner:null},process.env.JWT_SECRET,{algorithm:'HS256',audience:'keling-planet-draft',issuer:'keling-server',expiresIn:300});
  const created=await f.service.create({preview:{draft,draftToken},regionId:'r1',clientRequestId:randomUUID()},{}),access={token:created.sessionToken};
  const {attachment}=await f.service.attachments.create(created.session.id,textFile(),access);await f.drain();
  assert.equal((await f.service.attachments.get(created.session.id,attachment.id,access)).attachment.status,'READY');
  for(const invalidAccess of [{},{token:'a'.repeat(64)},{userId:f.userId}])await assert.rejects(f.service.attachments.get(created.session.id,attachment.id,invalidAccess),e=>e.code==='NOT_FOUND');
  await assert.rejects(f.service.attachments.get(f.session.id,attachment.id,f.access),e=>e.code==='NOT_FOUND');
  const rows=await f.db.agentRun.findMany({where:{id:{in:[created.session.id,attachment.id]}}});assert.ok(!JSON.stringify(rows).includes(created.sessionToken));
  await f.db.agentRun.deleteMany({where:{id:{in:[created.session.id,attachment.id]}}});
}));
