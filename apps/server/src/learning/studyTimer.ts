import { listPlanets } from './planets';
import { createHash } from 'node:crypto';
import { Prisma, PrismaClient } from '@prisma/client';
import { z } from 'zod';
import type { StudyTimerSession,StudyTimerResponse } from '@keling/shared';
import { studyTimerElapsed } from '@keling/shared';
import { AIError } from '../ai/catalog';
import { mutateOwnedTask } from '../services/taskMutations';

const MODE='LEARNING_STUDY_TIMER',TYPE='TIMED_LEARNING',DAY=86400000,OFFSET=8*3600000;
type Db=PrismaClient|Prisma.TransactionClient;
const owner=(userId:string)=>'study-timer:user:'+userId;
const digest=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const id=z.string().min(1).max(120),requestId=z.string().min(8).max(100).regex(/^[A-Za-z0-9_-]+$/);
const startSchema=z.object({courseId:id,taskId:id.optional(),clientRequestId:requestId}).strict();
const actionSchema=z.object({action:z.enum(['pause','resume','stop']),expectedVersion:z.number().int().min(1),clientRequestId:requestId}).strict();
type Stored={schema:1;session:StudyTimerSession;startHash:string;requests:Record<string,string>};
export type TimedInterval={schema:1;timerId:string;day:string;startedAt:string;endedAt:string;elapsedMs:number};
const conflict=()=>new AIError('TIMER_CONFLICT','计时已在另一端改变，请刷新当前计时',409);
const missing=()=>new AIError('NOT_FOUND','课程或计时不存在',404);
function decode(raw:string):Stored{try{const value=JSON.parse(raw);if(value.schema!==1||!value.session||!Number.isFinite(value.session.elapsedMs))throw new Error();return value;}catch{throw new AIError('TIMER_RECORD_INVALID','计时记录无法读取，请联系维护者',409);}}
export function splitTimedInterval(timerId:string,start:number,end:number):TimedInterval[]{
 const intervals:TimedInterval[]=[];let cursor=start;
 while(cursor<end){const boundary=(Math.floor((cursor+OFFSET)/DAY)+1)*DAY-OFFSET,next=Math.min(end,boundary);intervals.push({schema:1,timerId,day:new Date(cursor+OFFSET).toISOString().slice(0,10),startedAt:new Date(cursor).toISOString(),endedAt:new Date(next).toISOString(),elapsedMs:next-cursor});cursor=next;}
 return intervals;
}
function storedInterval(raw:string):TimedInterval|undefined{try{const v=JSON.parse(raw);if(v.schema===1&&typeof v.timerId==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.day)&&Number.isFinite(v.elapsedMs)&&v.elapsedMs>=0&&Date.parse(v.endedAt)-Date.parse(v.startedAt)===v.elapsedMs)return v;}catch{}return;}
/** One source for course/profile/calendar projections. Legacy self-reports stay separate. */
export async function timedLearningProjection(db:Db,userId:string,now=new Date()){
 if('$transaction'in db)return (db as PrismaClient).$transaction(tx=>timedLearningProjection(tx,userId,now),{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 const [records,running]=await Promise.all([db.studyRecord.findMany({where:{userId,type:TYPE},select:{courseId:true,notes:true}}),db.agentRun.findMany({where:{mode:MODE,userId:owner(userId),status:'RUNNING'},select:{result:true}})]);
 const byCourse:Record<string,number>={},byDay:Record<string,number>={},courseSessions:Record<string,Set<string>>={},lastStudiedAt:Record<string,string>={},sessions=new Set<string>();let totalMs=0;
 const add=(courseId:string|null,value:TimedInterval)=>{totalMs+=value.elapsedMs;if(courseId){byCourse[courseId]=(byCourse[courseId]||0)+value.elapsedMs;(courseSessions[courseId]??=new Set()).add(value.timerId);if(!lastStudiedAt[courseId]||lastStudiedAt[courseId]<value.endedAt)lastStudiedAt[courseId]=value.endedAt;}byDay[value.day]=(byDay[value.day]||0)+value.elapsedMs;sessions.add(value.timerId);};
 for(const record of records){const interval=storedInterval(record.notes);if(interval)add(record.courseId,interval);}
 for(const row of running){const session=decode(row.result).session,start=Date.parse(session.asOf);for(const interval of splitTimedInterval(session.id,start,Math.max(start,now.getTime())))add(session.courseId,interval);}
 return {totalMs,totalMinutes:Math.floor(totalMs/60000),byCourse,byDay,sessionCount:sessions.size,courseSessionCounts:Object.fromEntries(Object.entries(courseSessions).map(([id,sessions])=>[id,sessions.size])),lastStudiedAt};
}
export class StudyTimerService{
 constructor(private db:PrismaClient,private clock:()=>Date=()=>new Date()){}
 private present(stored:Stored,now:Date):StudyTimerResponse{return {session:{...stored.session,elapsedMs:studyTimerElapsed(stored.session,now.getTime()),asOf:now.toISOString()},serverNow:now.toISOString()};}
 async current(userId:string):Promise<StudyTimerResponse>{const now=this.clock(),row=await this.db.agentRun.findFirst({where:{mode:MODE,userId:owner(userId),status:{in:['RUNNING','PAUSED']}},orderBy:{createdAt:'desc'}});return row?this.present(decode(row.result),now):{session:null,serverNow:now.toISOString()};}
 async start(userId:string,raw:unknown):Promise<StudyTimerResponse>{const input=startSchema.parse(raw);if(!(await listPlanets(this.db,userId)).some(p=>p.courseId===input.courseId))throw new AIError('PLANET_REQUIRED','请在对应星球内开始学习计时',400);return mutateOwnedTask(this.db,userId,async tx=>{
  const now=this.clock(),sessionId='st_'+digest([userId,input.clientRequestId]).slice(0,40),startHash=digest(input),previous=await tx.agentRun.findFirst({where:{id:sessionId,mode:MODE,userId:owner(userId)}});
  if(previous){const stored=decode(previous.result);if(stored.startHash!==startHash)throw conflict();return this.present(stored,now);}
  if(await tx.agentRun.findFirst({where:{mode:MODE,userId:owner(userId),status:{in:['RUNNING','PAUSED']}}}))throw new AIError('TIMER_ACTIVE','已有学习计时，请恢复或停止当前计时后再开始',409);
  const course=await tx.course.findFirst({where:{id:input.courseId,userId,isArchived:false}});if(!course)throw missing();
  if(input.taskId){const task=await tx.task.findFirst({where:{id:input.taskId,userId}});if(!task||task.courseId&&task.courseId!==course.id)throw missing();}
  const at=now.toISOString(),session:StudyTimerSession={id:sessionId,courseId:course.id,courseName:course.name,...(input.taskId?{taskId:input.taskId}:{}),status:'RUNNING',version:1,elapsedMs:0,asOf:at,runningSince:at,startedAt:at,updatedAt:at,creditedMinutes:0};
  const stored:Stored={schema:1,session,startHash,requests:{}};
  await tx.agentRun.create({data:{id:sessionId,userId:owner(userId),courseId:course.id,goal:'主动学习计时',mode:MODE,startDate:'',examDate:'',dailyMinutes:0,status:'RUNNING',result:JSON.stringify(stored),toolTokenHash:'',expiresAt:new Date('2099-01-01T00:00:00Z')}});
  return this.present(stored,now);
 });}
 async action(userId:string,sessionId:string,raw:unknown):Promise<StudyTimerResponse>{const input=actionSchema.parse(raw);return mutateOwnedTask(this.db,userId,async tx=>{
  const row=await tx.agentRun.findFirst({where:{id:sessionId,mode:MODE,userId:owner(userId)}});if(!row)throw missing();const stored=decode(row.result),session=stored.session,hash=digest(input),now=this.clock();
  if(stored.requests[input.clientRequestId]){if(stored.requests[input.clientRequestId]!==hash)throw conflict();return this.present(stored,now);}
  if(session.version!==input.expectedVersion||session.status==='STOPPED'||input.action==='pause'&&session.status!=='RUNNING'||input.action==='resume'&&session.status!=='PAUSED')throw conflict();
  if(Object.keys(stored.requests).length>=1000&&input.action!=='stop')throw new AIError('TIMER_LIMIT','本次计时操作已达保存范围，请先停止计时',409);
  if(input.action==='resume'&&!await tx.course.findFirst({where:{id:session.courseId,userId,isArchived:false}}))throw missing();
  if(session.status==='RUNNING'){
   const start=Date.parse(session.asOf),end=Math.max(start,now.getTime()),projection=await timedLearningProjection(tx,userId,new Date(start));
   const priorCourseMs=projection.byCourse[session.courseId]||0;
   for(const interval of splitTimedInterval(session.id,start,end))await tx.studyRecord.create({data:{id:'timed_'+digest([session.id,session.version,interval.day]).slice(0,40),userId,courseId:session.courseId,taskId:session.taskId??null,type:TYPE,durationMinutes:Math.floor(interval.elapsedMs/60000),notes:JSON.stringify(interval),createdAt:new Date(Date.parse(interval.endedAt)-1)}});
   session.elapsedMs+=end-start;session.creditedMinutes+=Math.floor((priorCourseMs+end-start)/60000)-Math.floor(priorCourseMs/60000);
   await tx.course.updateMany({where:{id:session.courseId,userId},data:{lastStudiedAt:now}});
  }
  session.status=input.action==='resume'?'RUNNING':input.action==='pause'?'PAUSED':'STOPPED';session.runningSince=session.status==='RUNNING'?now.toISOString():null;session.asOf=now.toISOString();session.updatedAt=now.toISOString();session.version++;stored.requests[input.clientRequestId]=hash;
  const changed=await tx.agentRun.updateMany({where:{id:row.id,mode:MODE,userId:owner(userId),result:row.result,status:row.status},data:{result:JSON.stringify(stored),status:session.status}});if(changed.count!==1)throw conflict();
  return this.present(stored,now);
 });}
}
