import { taskContext } from '../agentarts/capabilities';
import {mutateOwnedTask} from '../services/taskMutations';
import {createHash,randomBytes} from 'node:crypto';
import {PrismaClient} from '@prisma/client';
import {z} from 'zod';
import {AIError} from '../ai/catalog';
import {retainBackground,RetainBackground} from '../services/background';
import {planetGenerationInput,generateNativePlanet,generatePlanet,usesNativePlanetGenerator,confirmPlanet} from './planets';
import {PlanetWorkTracker,runWithPlanetWork} from './planetWork';
import {publicGenerationError} from './generationErrors';
const MODE='LEARNING_PLANET_CREATION',hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const schema=planetGenerationInput.extend({clientRequestId:z.string().min(8).max(100).regex(/^[A-Za-z0-9_-]+$/)});
const owner=(userId?:string,token='')=>userId?'creation:user:'+userId:'creation:guest:'+hash(token);
function present(row:any,token?:string){const value=JSON.parse(row.result||'{}');return {id:row.id,clientRequestId:row.startDate,status:row.status,subject:row.goal,input:JSON.parse(row.events||'{}'),createdAt:row.createdAt.toISOString(),updatedAt:row.updatedAt.toISOString(),...value,...(row.error?{error:JSON.parse(row.error)}:{}),...(token?{jobToken:token}:{})};}
export async function getPlanetCreation(db:PrismaClient,id:string,userId?:string,token=''){
 const where={id,mode:MODE,userId:owner(userId,token),...(!userId?{toolTokenHash:hash(token)}:{})};
 const failure=publicGenerationError({code:'TIMEOUT'});
 await db.agentRun.updateMany({where:{...where,status:'RUNNING',expiresAt:{lte:new Date()}},data:{status:'FAILED',error:JSON.stringify({code:failure.code,message:failure.message})}});
 const row=await db.agentRun.findFirst({where});if(!row)throw new AIError('NOT_FOUND','创建记录不存在',404);return present(row);
}
export async function listPlanetCreations(db:PrismaClient,userId:string){const rows=await db.agentRun.findMany({where:{mode:MODE,userId:owner(userId)},orderBy:{createdAt:'desc'}});return Promise.all(rows.map(row=>getPlanetCreation(db,row.id,userId)));}
export async function startPlanetCreation(db:PrismaClient,raw:unknown,userId?:string,retain:RetainBackground=retainBackground,generate?:(input:any,userId:string|undefined,signal:AbortSignal)=>Promise<any>,retryId?:string,guestToken?:string){
 const {clientRequestId,...input}=schema.parse(raw),token=guestToken&&/^[a-f0-9]{64}$/.test(guestToken)?guestToken:randomBytes(32).toString('hex');
 // Keys stay only in the running closure; never store request credentials or raw key hashes.
 const {credentials,...publicInput}=input,fingerprint=hash(JSON.stringify(publicInput));
 const id=retryId??'pc_'+hash(owner(userId,token)+'|'+clientRequestId),existing=await db.agentRun.findUnique({where:{id}});
 if(existing&&!retryId){if(existing.sources!==fingerprint)throw new AIError('IDEMPOTENCY_CONFLICT','创建编号已用于其他主题',409);return getPlanetCreation(db,id,userId,token);}
 const allocate=async(tx:any)=>{
  const current=await tx.agentRun.findUnique({where:{id}});
  if(current&&!retryId){if(current.sources!==fingerprint)throw new AIError('IDEMPOTENCY_CONFLICT','创建编号已用于其他主题',409);return {row:current,created:false};}
  if(await tx.agentRun.count({where:{mode:MODE,userId:owner(userId,token),status:'RUNNING',expiresAt:{gt:new Date()}}})>=2)throw new AIError('RATE_LIMITED','已有星球正在创建，请先查看进度',429);
  const data={status:'RUNNING',startDate:clientRequestId,goal:input.subject,error:'',result:'',sources:fingerprint,events:JSON.stringify(publicInput),expiresAt:new Date(Date.now()+330000)};
  if(retryId){if(!current||current.userId!==owner(userId)||current.mode!==MODE)throw new AIError('NOT_FOUND','创建记录不存在',404);if(current.status!=='FAILED')return {row:current,created:false};if(current.startDate===clientRequestId)throw new AIError('IDEMPOTENCY_CONFLICT','重试需使用新的请求编号',409);await tx.agentRun.update({where:{id},data});return {row:await tx.agentRun.findUniqueOrThrow({where:{id}}),created:true};}
  return {row:await tx.agentRun.create({data:{...data,id,userId:owner(userId,token),courseId:'',mode:MODE,examDate:'',dailyMinutes:0,toolTokenHash:hash(token)}}),created:true};
 };
 const allocated=userId?await mutateOwnedTask(db,userId,allocate):await db.$transaction(allocate);
 const row=allocated.row;if(!allocated.created)return present(row,!userId?token:undefined);
 let writes:Promise<unknown>=Promise.resolve();
 const tracker=new PlanetWorkTracker('planet',input.generateArtwork,p=>{writes=writes.then(()=>db.agentRun.updateMany({where:{id,status:'RUNNING',startDate:clientRequestId},data:{result:JSON.stringify({progress:p})}})).catch(()=>console.warn('Could not persist creation milestone',id));});
 const work=(async()=>{const abort=new AbortController();let timer:ReturnType<typeof setTimeout>|undefined;try{
  const operation=generate??(usesNativePlanetGenerator(input)?generateNativePlanet:generatePlanet);
  const generated=await Promise.race([taskContext.run(id,()=>runWithPlanetWork(tracker,()=>operation(input,userId,abort.signal))),new Promise<never>((_,reject)=>{timer=setTimeout(()=>{abort.abort();reject(new AIError('TIMEOUT','星球创建超时，可重新尝试',504));},300000);})]);
  const progress=tracker.finish(true);await writes;
  const finish=async(tx:any)=>{
   if(!await tx.agentRun.findFirst({where:{id,status:'RUNNING',startDate:clientRequestId,expiresAt:{gt:new Date()}}}))return;
   const planet=userId?await confirmPlanet(db,userId,{draft:generated.draft,draftToken:generated.draftToken,clientRequestId:id},tx):undefined;
   await tx.agentRun.updateMany({where:{id,status:'RUNNING',startDate:clientRequestId},data:{status:'SUCCEEDED',courseId:planet?.courseId||'',result:JSON.stringify({...generated,...(planet?{planet}:{}),progress})}});
  };
  if(userId)await mutateOwnedTask(db,userId,finish);else await db.$transaction(finish);

 }catch(e){abort.abort();const safe=publicGenerationError(e),progress=tracker.finish(false);await writes;await db.agentRun.updateMany({where:{id,status:'RUNNING',startDate:clientRequestId},data:{status:'FAILED',result:JSON.stringify({progress}),error:JSON.stringify({code:safe.code,message:safe.message,failure:safe.failure})}});}finally{if(timer)clearTimeout(timer);}})();
 retain(work.catch(()=>console.error('Creation persistence failed',id)));
 return {...present(row,!userId?token:undefined),progress:tracker.snapshot()};
}


export async function retryPlanetCreation(db:PrismaClient,id:string,raw:unknown,userId:string){const current=await getPlanetCreation(db,id,userId);const input=z.object({clientRequestId:z.string(),credentials:z.unknown().optional()}).passthrough().parse(raw);return startPlanetCreation(db,{...current.input,...input},userId,retainBackground,undefined,id);}
