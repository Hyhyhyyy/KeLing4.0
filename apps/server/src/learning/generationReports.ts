import { createHash } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { generationFailure } from '@keling/shared';
import { AIError } from '../ai/catalog';
import { planetRecoveryInput } from './planets';

const mode='PLANET_EXPLORATION_REPORT';
const hash=(text:string)=>createHash('sha256').update(text).digest('hex');
const recovery=planetRecoveryInput;
const inputSchema=z.object({clientRequestId:z.string().regex(/^[A-Za-z0-9_-]{8,100}$/),subject:z.string().trim().min(1).max(80),level:z.string().trim().min(1).max(80).default('入门'),goal:z.string().trim().max(300).default(''),contextMode:z.enum(['auto','general','internet_culture']).default('auto'),questionCount:z.union([z.literal(6),z.literal(12),z.literal(18)]).default(12),recovery:recovery.optional(),failure:z.object({code:z.string().max(100),stage:z.string().max(40).optional(),reasons:z.array(z.string().max(100)).max(10).optional()}).strict()}).strict();
function owner(userId?:string,guestKey=''){
 if(userId)return 'planet-report:user:'+userId;
 if(!/^[a-f0-9]{32,128}$/.test(guestKey))throw new AIError('AUTH_REQUIRED','需要本次游客会话才能读取探索记录',401);
 return 'planet-report:guest:'+hash(guestKey);
}
/** User-submitted support records, never claims of staff acknowledgement or model verification. */
export async function saveGenerationReport(db:PrismaClient,raw:unknown,userId?:string,guestKey=''){
 const input=inputSchema.parse(raw),userKey=owner(userId,guestKey),{clientRequestId,failure:reported,...context}=input;
 const failure=generationFailure(reported.code,reported.stage,reported.reasons);
 const payload={...context,failure},fingerprint=hash(JSON.stringify(payload)),id='pr_'+hash(userKey+':'+clientRequestId);
 const existing=await db.agentRun.findFirst({where:{id,mode,userId:userKey}});
 const read=(row:{result:string;events:string})=>{if(row.events!==fingerprint)throw new AIError('REQUEST_CONFLICT','该报告请求已用于其他内容',409);return {report:JSON.parse(row.result)};};
 if(existing)return read(existing);
 const report={id,...payload,createdAt:new Date().toISOString(),status:'recorded' as const};
 try{
  await db.agentRun.create({data:{id,userId:userKey,courseId:'',goal:'待探索星球：'+context.subject,mode,startDate:'',examDate:'',dailyMinutes:0,status:'RECORDED',result:JSON.stringify(report),events:fingerprint,sources:JSON.stringify({origin:'user_report',humanAcknowledged:false}),toolTokenHash:hash(userKey),expiresAt:new Date(Date.now()+365*86400_000)}});
 }catch(error){
  if(!error||typeof error!=='object'||!('code'in error)||error.code!=='P2002')throw error;
  const duplicate=await db.agentRun.findFirst({where:{id,mode,userId:userKey}});if(!duplicate)throw error;return read(duplicate);
 }
 return {report};
}
export async function listGenerationReports(db:PrismaClient,userId?:string,guestKey=''){
 const rows=await db.agentRun.findMany({where:{mode,userId:owner(userId,guestKey)},orderBy:{createdAt:'desc'},take:50});
 return {reports:rows.map(row=>JSON.parse(row.result))};
}
