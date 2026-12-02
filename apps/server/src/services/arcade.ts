import {createHash,randomBytes} from 'node:crypto';
import {PrismaClient} from '@prisma/client';
import {z} from 'zod';
import {ARCADE_RULES,replayArcade,arcadeReward,journeyDate} from '@keling/shared';
import {transaction,lockAccount,saveAccount} from '../expedition/service';
import {AIError} from '../ai/catalog';
const mode='XUAN_RUNNER_V1';
const startInput=z.object({kind:z.literal('runner'),clientRequestId:z.string().min(8).max(100).regex(/^[A-Za-z0-9_-]+$/)}).strict();
const finishInput=z.object({ticks:z.number().int().min(1).max(18000),inputs:z.array(z.object({tick:z.number().int().min(0).max(17999),action:z.literal('jump')}).strict()).max(1800)}).strict();
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export async function startArcade(db:PrismaClient,userId:string,raw:unknown,now=new Date()){
 const input=startInput.parse(raw),runId='arc_'+hash(userId+'|'+input.clientRequestId).slice(0,40);
 return transaction(db,async tx=>{await lockAccount(tx,userId,now);const old=await tx.agentRun.findFirst({where:{id:runId,userId,mode}});if(old){if(old.expiresAt<=now)throw new AIError('EXPIRED','这次航行已过期，请开始新一局',409);return JSON.parse(old.result).start;}
 const start={runId,kind:input.kind,seed:randomBytes(4).readUInt32LE(),version:ARCADE_RULES.version,maxTicks:ARCADE_RULES.maxTicks};
 await tx.agentRun.create({data:{id:runId,userId,courseId:'',goal:'星芽的星际跑酷',mode,startDate:'',examDate:'',dailyMinutes:0,status:'READY',toolTokenHash:'',expiresAt:new Date(now.getTime()+2*3600000),result:JSON.stringify({start})}});return start;});
}
export async function finishArcade(db:PrismaClient,userId:string,id:string,raw:unknown,now=new Date()){
 const input=finishInput.parse(raw),requestHash=hash(JSON.stringify(input));
 return transaction(db,async tx=>{
  const account=await lockAccount(tx,userId,now),row=await tx.agentRun.findFirst({where:{id,userId,mode}});
  if(!row)throw new AIError('NOT_FOUND','找不到这次航行',404);
  const stored=JSON.parse(row.result);
  if(stored.receipt){if(stored.requestHash!==requestHash)throw new AIError('CONFLICT','这次航行已结算，请使用原记录重试',409);return {...stored.receipt,duplicate:true};}
  if(row.expiresAt<=now)throw new AIError('EXPIRED','这次航行已过期，请开始新一局',409);
  if(input.ticks>(now.getTime()-row.createdAt.getTime())*0.06+120)throw new AIError('INVALID_REPLAY','航行时间无法核对，请完成一局后再领取',400);
  let state;try{state=replayArcade('runner',stored.start.seed,input.ticks,input.inputs);}catch{throw new AIError('INVALID_REPLAY','航行记录不完整，未发放结晶',400);}
  const day=journeyDate(now),stableKey='arcade:'+day+':'+id;
  const grants=await tx.rewardGrant.aggregate({where:{userId,kind:'ARCADE',stableKey:{startsWith:'arcade:'+day+':' }},_sum:{crystals:true}});
  const used=grants._sum.crystals||0,crystalsGranted=arcadeReward(state.score,used);
  await tx.rewardGrant.create({data:{userId,stableKey,kind:'ARCADE',exp:0,crystals:crystalsGranted,ruleVersion:'runner-1',reason:'跑酷障碍重放核验；不计学习经验或掌握',sourceId:id,createdAt:now}});
  account.crystals+=crystalsGranted;account.revision++;await saveAccount(tx,userId,account);
  const receipt={score:state.score,crystalsGranted,dailyRemaining:Math.max(0,10-used-crystalsGranted),balance:account.crystals,duplicate:false};
  await tx.agentRun.update({where:{id},data:{status:'SUCCEEDED',result:JSON.stringify({...stored,requestHash,receipt})}});return receipt;
 });
}
