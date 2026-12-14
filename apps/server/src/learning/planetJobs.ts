import { taskContext } from '../agentarts/capabilities';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { AIError } from '../ai/catalog';
import { retainBackground, RetainBackground } from '../services/background';
import { generateNativePlanet,planetGenerationInput } from './planets';
import { diagnosticForJob } from './planetDiagnostics';
import type { PlanetWorkKind,PlanetWorkProgress } from '@keling/shared';
import { PlanetWorkTracker,runWithPlanetWork } from './planetWork';
import { publicGenerationError } from './generationErrors';

const mode='LEARNING_PLANET_GENERATION';
const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
const ownerKey=(userId:string|undefined,token:string)=>'planet:'+(userId?'user:'+userId:'guest:'+hash(token));
export async function startPlanetGenerationJob(db:PrismaClient,raw:unknown,userId?:string,retain:RetainBackground=retainBackground){
 const input=planetGenerationInput.parse(raw);return startPlanetWorkJob(db,signal=>generateNativePlanet(input,userId,signal),userId,retain,{kind:'planet',artwork:input.generateArtwork});
}
export async function startPlanetWorkJob(db:PrismaClient,operation:(signal:AbortSignal)=>Promise<unknown>,userId?:string,retain:RetainBackground=retainBackground,options:{kind:PlanetWorkKind;artwork?:boolean}={kind:'planet'}){
 const jobToken=randomBytes(32).toString('hex'),userKey=ownerKey(userId,jobToken),now=new Date();
 // Generation jobs are temporary transport records; confirmed planets use account-owned Notes.
 await db.agentRun.deleteMany({where:{mode,createdAt:{lt:new Date(Date.now()-86400_000)}}});
 if(await db.agentRun.count({where:{mode,userId:userKey,status:'RUNNING',expiresAt:{gt:now}}})>=2)throw new AIError('RATE_LIMITED','已有星球正在生成，请先查看进度',429);
 const job=await db.agentRun.create({data:{userId:userKey,courseId:'',goal:'学习星球生成',mode,startDate:'',examDate:'',dailyMinutes:0,toolTokenHash:hash(jobToken),expiresAt:new Date(Date.now()+300_000)}});
 let writes:Promise<unknown>=Promise.resolve();
 const tracker=new PlanetWorkTracker(options.kind,!!options.artwork,progress=>{
  writes=writes.then(()=>db.agentRun.updateMany({where:{id:job.id,mode,status:'RUNNING'},data:{result:JSON.stringify({progress})}})).catch(()=>console.warn('Could not persist planet work milestone',job.id));
 });
 const work=(async()=>{let timeout:ReturnType<typeof setTimeout>|undefined;const abort=new AbortController();try{
  const result=await Promise.race([taskContext.run(job.id,()=>runWithPlanetWork(tracker,()=>operation(abort.signal))),new Promise<never>((_,reject)=>{timeout=setTimeout(()=>{abort.abort();reject(new AIError('TIMEOUT','星球生成超时，请重试',504));},300_000);})]);
  tracker.update('finalize','running','packaging','finalize_persist');const progress=tracker.finish(true);await writes;
  await db.agentRun.updateMany({where:{id:job.id,mode,status:'RUNNING',expiresAt:{gt:new Date()}},data:{status:'SUCCEEDED',result:JSON.stringify({...result as object,progress})}});
 }catch(e){abort.abort();const before=tracker.snapshot(),active=before.steps.filter(step=>step.state==='running'),stage=active.length===1?active[0].id:undefined,safe=publicGenerationError(e,stage),progress=tracker.finish(false);await writes;const error={code:safe.code,error:safe.message,failure:safe.failure,...(diagnosticForJob(e)?{diagnostic:diagnosticForJob(e)}:{})};await db.agentRun.updateMany({where:{id:job.id,mode,status:'RUNNING'},data:{status:'FAILED',error:JSON.stringify(error),result:JSON.stringify({progress})}});}finally{if(timeout)clearTimeout(timeout);}})();
 retain(work.catch(()=>console.error('Could not persist planet generation outcome',job.id)));
 return {jobId:job.id,status:'RUNNING' as const,progress:tracker.snapshot(),...(!userId?{jobToken}:{})};
}
export async function getPlanetGenerationJob(db:PrismaClient,id:string,userId?:string,token=''){
 if(!userId&&!/^[a-f0-9]{64}$/.test(token))throw new AIError('NOT_FOUND','生成记录不存在',404);
 const where={id,mode,userId:ownerKey(userId,token)};
 const expired=publicGenerationError({code:'TIMEOUT'});await db.agentRun.updateMany({where:{...where,status:'RUNNING',expiresAt:{lte:new Date()}},data:{status:'FAILED',error:JSON.stringify({code:expired.code,error:expired.message,failure:expired.failure})}});
 const job=await db.agentRun.findFirst({where});if(!job)throw new AIError('NOT_FOUND','生成记录不存在',404);
 if(job.status==='SUCCEEDED')return {jobId:id,status:'SUCCEEDED',...JSON.parse(job.result)};
 const progress=(()=>{try{return JSON.parse(job.result||'{}').progress as PlanetWorkProgress|undefined;}catch{return undefined;}})();
 if(job.status==='FAILED'){const stored=JSON.parse(job.error||'{"code":"MODEL_FAILED"}'),safe=publicGenerationError(stored);return {jobId:id,status:'FAILED',code:safe.code,error:safe.message,failure:safe.failure,...(stored.diagnostic?{diagnostic:stored.diagnostic}:{}),...(progress?{progress}: {})};}
 return {jobId:id,status:'RUNNING',...(progress?{progress}:{})};
}
