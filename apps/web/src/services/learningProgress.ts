import type { KnowledgeNode } from '../types';
import { fingerprintKnowledgeNode, studyTimerElapsed, type CourseMastery, type StudyTimerSession, type StudyTimerResponse, type TeachbackSession } from '@keling/shared';
import api from './api';
import { getGuestSessionId, subscribeGuestSession } from './guestSession';
import { getGuestWorkspace, setGuestTimerProjection } from './guestData';

type TimerState={session:StudyTimerSession|null;offset:number;sampledAt:number;serverNow:number;busy:boolean;error:string;loaded:boolean};
let state:TimerState={session:null,offset:0,sampledAt:performance.now(),serverNow:Date.now(),busy:false,error:'',loaded:false};
let owner='',requestSerial=0,connections=0;
let poll:ReturnType<typeof setInterval>|undefined;
const onFocus=()=>void studyTimer.refresh();
const listeners=new Set<()=>void>(),guestEvidence=new Map<string,TeachbackSession>();
setGuestTimerProjection((courseId,day)=>{if(!getGuestSessionId()||state.session?.status!=='RUNNING'||courseId&&state.session.courseId!==courseId)return 0;const start=Date.parse(state.session.asOf),end=state.serverNow+Math.max(0,performance.now()-state.sampledAt),dayStart=day?Date.parse(day+'T00:00:00+08:00'):start;return Math.max(0,Math.min(end,day?dayStart+86400000:end)-Math.max(start,dayStart));});
const scope=()=>getGuestSessionId()?`guest:${getGuestSessionId()}`:`account:${localStorage.getItem('token')||''}`;
function emit(next:Partial<TimerState>){state={...state,...next};listeners.forEach(listener=>listener());}
export function learningChanged(){window.dispatchEvent(new CustomEvent('keling:learning-changed'));}
function ensureScope(){const next=scope();if(owner!==next){owner=next;requestSerial++;state={session:null,offset:0,sampledAt:performance.now(),serverNow:Date.now(),busy:false,error:'',loaded:false};listeners.forEach(listener=>listener());}}
subscribeGuestSession(()=>{guestEvidence.clear();owner='';ensureScope();if(connections)void studyTimer.refresh();});
function accept(result:StudyTimerResponse){if(!result||!('session'in result)||!Number.isFinite(Date.parse(result.serverNow))||result.session&&(!['RUNNING','PAUSED','STOPPED'].includes(result.session.status)||!Number.isFinite(result.session.elapsedMs)||result.session.elapsedMs<0||!Number.isFinite(Date.parse(result.session.asOf))||!Number.isSafeInteger(result.session.version)))throw new Error('计时数据未能确认');const next=result.session,current=state.session;if(next&&current?.id===next.id&&current.version>next.version)return;emit({session:next,offset:Date.parse(result.serverNow)-Date.now(),sampledAt:performance.now(),serverNow:Date.parse(result.serverNow),loaded:true});}
function safeError(error:unknown){const code=(error as {response?:{data?:{code?:string}}})?.response?.data?.code;return code==='TIMER_CONFLICT'?'计时状态已更新，请按当前状态继续。':code==='TIMER_ACTIVE'?'已有一段学习正在计时，请先停止并保存。':code==='NOT_FOUND'?'课程或计时记录已变化，请重新读取。':'计时操作未能确认，请重新读取后再试。';}
export const studyTimer={
 connect(){connections++;if(connections===1){void this.refresh();window.addEventListener('focus',onFocus);poll=setInterval(()=>{if(document.visibilityState!=='hidden')void this.refresh();},20000);}return()=>{connections=Math.max(0,connections-1);if(!connections){clearInterval(poll);poll=undefined;window.removeEventListener('focus',onFocus);}};},
 subscribe(listener:()=>void){listeners.add(listener);return()=>listeners.delete(listener);},
 getSnapshot:()=>state,
 async refresh(force=false){ensureScope();if(state.busy&&!force)return;const expected=owner,serial=++requestSerial;try{if(getGuestSessionId()){emit({loaded:true});return;}const {data}=await api.get<StudyTimerResponse>('/learning/v1/study-timer');if(owner===expected&&scope()===expected&&serial===requestSerial){const changed=state.session?.id!==data.session?.id||state.session?.version!==data.session?.version;accept(data);emit({error:''});if(changed)learningChanged();}}catch(error){if(owner===expected&&scope()===expected&&serial===requestSerial)emit({error:safeError(error),loaded:true});}},
 async start(courseId:string,taskId?:string){ensureScope();if(state.busy)throw new Error('请等待当前计时操作完成。');const expected=owner;requestSerial++;emit({busy:true,error:''});try{if(getGuestSessionId()){
   if(state.session&&state.session.status!=='STOPPED')throw new Error('active');
   const course=getGuestWorkspace().courses.find(item=>item.id===courseId);if(!course)throw new Error('course');const now=new Date().toISOString();accept({serverNow:now,session:{id:crypto.randomUUID(),courseId,courseName:course.name,...(taskId?{taskId}:{}),status:'RUNNING',version:1,elapsedMs:0,asOf:now,runningSince:now,startedAt:now,updatedAt:now,creditedMinutes:0}});
  }else{const {data}=await api.post<StudyTimerResponse>('/learning/v1/study-timer/start',{courseId,...(taskId?{taskId}:{}),clientRequestId:crypto.randomUUID()});if(owner===expected&&scope()===expected)accept(data);}
 }catch(error){if(owner===expected&&scope()===expected){await this.refresh(true);emit({error:state.session&&state.session.status!=='STOPPED'?'已有一段学习正在计时，请先停止并保存。':safeError(error)});}throw error;}finally{if(owner===expected&&scope()===expected)emit({busy:false});}},
 async action(action:'pause'|'resume'|'stop'){ensureScope();const current=state.session;if(state.busy)throw new Error('请等待当前计时操作完成。');if(!current)return;const expected=owner;requestSerial++;emit({busy:true,error:''});try{if(getGuestSessionId()){
   if(current.status==='STOPPED')return;const elapsedMs=studyTimerElapsed(current,state.serverNow+Math.max(0,performance.now()-state.sampledAt)),now=new Date(current.status==='RUNNING'?Date.parse(current.asOf)+elapsedMs-current.elapsedMs:Date.now()).toISOString();const status=action==='stop'?'STOPPED':action==='pause'?'PAUSED':'RUNNING';const next={...current,status,elapsedMs,asOf:now,runningSince:status==='RUNNING'?now:null,updatedAt:now,version:current.version+1} as StudyTimerSession;
   const w=getGuestWorkspace();
   if(current.status==='RUNNING'){
    let start=Date.parse(current.asOf);const end=Date.parse(now);w.timedIntervals||=[];
    while(start<end){const day=new Date(start+8*3600000).toISOString().slice(0,10),boundary=Date.parse(day+'T00:00:00+08:00')+86400000,finish=Math.min(end,boundary);w.timedIntervals.push({courseId:current.courseId,timerId:current.id,day,elapsedMs:finish-start});start=finish;}
   }
   if(action==='stop'){next.creditedMinutes=Math.floor(elapsedMs/60000);const course=w.courses.find(item=>item.id===current.courseId);if(course){course.lastStudiedAt=now;course.updatedAt=now;}}

   accept({serverNow:now,session:next});
  }else{const {data}=await api.post<StudyTimerResponse>(`/learning/v1/study-timer/${encodeURIComponent(current.id)}/actions`,{action,expectedVersion:current.version,clientRequestId:crypto.randomUUID()});if(owner===expected&&scope()===expected)accept(data);}
  if(owner===expected&&scope()===expected)learningChanged();
 }catch(error){if(owner===expected&&scope()===expected){await this.refresh(true);emit({error:safeError(error)});}throw error;}finally{if(owner===expected&&scope()===expected)emit({busy:false});}},
};
export function rememberTeachingEvidence(session:TeachbackSession){if(getGuestSessionId()){guestEvidence.set(session.id,structuredClone(session));getGuestWorkspace().teachingEvidence=[...guestEvidence.values()];}if(session.phase==='review')learningChanged();}
export async function getCourseMastery(courseId:string):Promise<CourseMastery>{
 if(!getGuestSessionId()){const expected=scope(),{data}=await api.get<CourseMastery>(`/learning/v1/courses/${encodeURIComponent(courseId)}/mastery`);if(scope()!==expected)throw new Error('学习空间已切换');return data;}
 const expected=scope(),w=getGuestWorkspace(),nodes=await Promise.all(w.nodes.filter(node=>node.courseId===courseId).map(async node=>{const content={id:node.id,name:node.name,description:node.description,parentIds:node.parentIds},fingerprint=await fingerprintKnowledgeNode(content);const session=[...guestEvidence.values()].find(item=>item.courseId===courseId&&item.source.node?.id===node.id&&item.source.node.fingerprint===fingerprint&&item.turns.some(turn=>turn.status==='SUCCEEDED'&&turn.phase==='transfer'&&turn.assistant?.nodeAssessment?.verdict==='demonstrated'&&turn.assistant.nodeAssessment.nodeId===node.id));const turn=session?.turns.filter(item=>item.status==='SUCCEEDED'&&item.phase==='transfer'&&item.assistant?.nodeAssessment?.verdict==='demonstrated').at(-1);return {...content,fingerprint,status:session?'mastered' as const:'unmastered' as const,...(session&&turn?{evidence:{sessionId:session.id,round:turn.round,turnId:turn.id,reviewedAt:turn.completedAt||session.updatedAt}}:{})};}));
 if(scope()!==expected)throw new Error('学习空间已切换');
 const mastered=nodes.filter(node=>node.status==='mastered').length;return{courseId,nodes,mastered,total:nodes.length,ratio:nodes.length?mastered/nodes.length:0};
}

export function studyDurationLabel(value:{totalStudyMinutes:number;totalStudyMs?:number}){if(value.totalStudyMinutes>0)return `${value.totalStudyMinutes}分钟`;if((value.totalStudyMs||0)>0)return value.totalStudyMs!<1000?'不到1秒':`${Math.floor(value.totalStudyMs!/1000)}秒`;return '0分钟';}

export async function projectGraphMastery(nodes:KnowledgeNode[],mastery:CourseMastery):Promise<KnowledgeNode[]>{return Promise.all(nodes.map(async node=>{const fingerprint=await fingerprintKnowledgeNode(node);return {...node,masteryLevel:mastery.nodes.some(item=>item.id===node.id&&item.status==='mastered'&&item.fingerprint===fingerprint)?1:0};}));}
