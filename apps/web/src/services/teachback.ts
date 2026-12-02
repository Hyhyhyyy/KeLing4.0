import { fingerprintKnowledgeNode, teachbackAttachmentErrorMessages } from '@keling/shared';
import { getGuestWorkspace } from './guestData';
import type { LearningNodeContent, TeachbackActionInput, TeachbackSession, TeachbackSessionResponse, TeachbackTurnInput, TeachbackAttachment, TeachbackAttachmentInput, TeachbackAttachmentCapabilities } from '@keling/shared';
import { rememberTeachingEvidence } from './learningProgress';
import { hostingCredentials, hostingHeaders } from './appPath';
import { getGuestSessionId, subscribeGuestSession } from './guestSession';
import { getGuestPlanetTeachingPreview } from './planets';

const base=(import.meta.env.VITE_API_BASE_URL||'/api').replace(/\/+$/,'')+'/learning/v1/teachback';
const guestTokens=new Map<string,string>(),guestSessions=new Map<string,TeachbackSession>();
subscribeGuestSession(()=>{guestTokens.clear();guestSessions.clear();});
const identity=()=>getGuestSessionId()?`guest:${getGuestSessionId()}`:`account:${localStorage.getItem('token')||''}`;
const messages:Record<string,string>={UNAUTHORIZED:'登录已失效，请重新登录。',SOURCE_CHANGED:'讲义已更新，请开启一份新的教学记录。',STALE_SOURCE:'讲义已更新，请开启一份新的教学记录。',VERSION_CONFLICT:'教学记录已更新，请重新读取后继续。',REVISION_CONFLICT:'教学记录已更新，请重新读取后继续。',NOT_CONFIGURED:'星芽尚未连接可用模型，请稍后再试。',NOT_FOUND:'这份教学记录暂时无法读取。',ROUND_LIMIT:'这份记录已完成三轮，可开启新的教学记录。',RATE_LIMITED:'请求较多，请稍后再试。',TIMEOUT:'星芽回应超时，你的讲述已保留。'};
Object.assign(messages,{TEACHBACK_CONFLICT:messages.VERSION_CONFLICT,TEACHBACK_STALE_SOURCE:messages.SOURCE_CHANGED,TEACHBACK_LIMIT:messages.ROUND_LIMIT,TEACHBACK_ROUND_COMPLETE:'本轮已进入教学回看，可以再教一轮。'});
function checkScope(scope:string){if(identity()!==scope)throw new Error('学习空间已切换，旧请求已停止。');}
function sessionResponse(value:unknown):TeachbackSessionResponse {
  const result=value as TeachbackSessionResponse|undefined,session=result?.session;
  if(!session||typeof session.id!=='string'||!Number.isSafeInteger(session.version)||!['READY','RUNNING'].includes(session.status)||!['explain','clarify','transfer','review'].includes(session.phase)||!['CURRENT','STALE','SNAPSHOT'].includes(session.sourceStatus)||!Array.isArray(session.turns)||!session.source||typeof session.source.lesson!=='string'||!Array.isArray(session.source.sources))throw new Error('教学记录无法读取，你的讲述已保留。');
  return result!;
}
async function request(path:string,body?:unknown,signal?:AbortSignal,sessionId?:string):Promise<unknown>{
  const scope=identity(),guest=!!getGuestSessionId(),accountToken=guest?null:localStorage.getItem('token');
  const sessionToken=guest&&sessionId?guestTokens.get(sessionId):undefined;
  if(guest&&sessionId&&!sessionToken)throw new Error('本次教学会话已结束，请重新开始。');
  try{
    const response=await fetch(base+path,{method:body===undefined?'GET':'POST',credentials:hostingCredentials,redirect:'error',cache:'no-store',headers:{...hostingHeaders(),'Content-Type':'application/json',...(accountToken?{Authorization:`Bearer ${accountToken}`} :{}),...(sessionToken?{'X-Teachback-Token':sessionToken}:{})},signal:signal?AbortSignal.any([signal,AbortSignal.timeout(90000)]):AbortSignal.timeout(90000),...(body===undefined?{}:{body:JSON.stringify(body)})});
    const data=await response.json().catch(()=>null);checkScope(scope);
    if(!response.ok)throw Object.assign(new Error((path.includes('/attachments')&&data?.code==='TIMEOUT'?'附件读取超时，文件与讲述已保留，请重新读取结果。':undefined)||messages[data?.code]||teachbackAttachmentErrorMessages[data?.code]||(path.includes('/attachments')?'附件请求未完成，文件与讲述已保留。':'教学请求未完成，你的讲述已保留。')),{code:typeof data?.code==='string'?data.code:'REQUEST_FAILED',retryable:response.status>=500||response.status===429});
    return data;
  }catch(error){checkScope(scope);if(signal?.aborted)throw new Error('已停止等待，你的讲述已保留。');if(error&&typeof error==='object'&&'name' in error&&error.name==='TimeoutError')throw new Error('本次等待已超时，可稍后重新读取结果；你的讲述已保留。');if(error instanceof Error&&error.name==='Error')throw error;throw Object.assign(new Error('网络连接中断，你的讲述已保留。'),{retryable:true});}
}
export async function guestTeachingIsCurrent(session:TeachbackSession):Promise<boolean>{
  if(!getGuestSessionId()||!session.source.node)return true;
  const expected=identity(),snapshot=session.source.node,current=getGuestWorkspace().nodes.find(node=>node.id===snapshot.id&&node.courseId===snapshot.courseId);
  if(!current)return false;const fingerprint=await fingerprintKnowledgeNode(current);checkScope(expected);return fingerprint===snapshot.fingerprint;
}
async function requireCurrentGuestNode(session:TeachbackSession){if(!await guestTeachingIsCurrent(session))throw Object.assign(new Error(messages.TEACHBACK_STALE_SOURCE),{code:'TEACHBACK_STALE_SOURCE'});}
async function remember(value:unknown):Promise<TeachbackSession> {
  const result=sessionResponse(value);
  if(getGuestSessionId()&&!await guestTeachingIsCurrent(result.session))result.session={...result.session,sourceStatus:'STALE'};
  if(getGuestSessionId()){
    if(result.sessionToken)guestTokens.set(result.session.id,result.sessionToken);
    guestSessions.set(result.session.id,structuredClone(result.session));
  }
  rememberTeachingEvidence(result.session);
  return result.session;
}
function wait(signal:AbortSignal){return new Promise<void>((resolve,reject)=>{if(signal.aborted){reject(new Error('已停止等待。'));return;}const stop=()=>{clearTimeout(timer);reject(new Error('已停止等待。'));};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve();},1500);signal.addEventListener('abort',stop,{once:true});});}
export const teachbackAPI={
  async attachmentCapabilities(signal?:AbortSignal):Promise<TeachbackAttachmentCapabilities>{
    const value=await request('/attachment-capabilities',undefined,signal) as TeachbackAttachmentCapabilities;
    if(!Array.isArray(value?.formats)||!Number.isSafeInteger(value.maxFileBytes)||!Number.isSafeInteger(value.maxAttachments)||!Number.isSafeInteger(value.maxSelectedChars))throw new Error('附件能力暂时无法读取，请重试。');
    return value;
  },
  async listAttachments(sessionId:string,signal?:AbortSignal):Promise<TeachbackAttachment[]>{
    const value=await request(`/sessions/${encodeURIComponent(sessionId)}/attachments`,undefined,signal,sessionId) as {attachments:TeachbackAttachment[]};
    if(!Array.isArray(value?.attachments))throw new Error('附件记录暂时无法读取，请重试。');return value.attachments;
  },
  async uploadAttachment(session:TeachbackSession,input:TeachbackAttachmentInput,signal?:AbortSignal):Promise<TeachbackAttachment>{
    await requireCurrentGuestNode(session);
    const value=await request(`/sessions/${encodeURIComponent(session.id)}/attachments`,input,signal,session.id) as {attachment:TeachbackAttachment};
    if(!value?.attachment?.id)throw new Error('附件未返回解析记录，请重试。');return value.attachment;
  },
  async getAttachment(sessionId:string,id:string,signal?:AbortSignal):Promise<TeachbackAttachment>{
    const value=await request(`/sessions/${encodeURIComponent(sessionId)}/attachments/${encodeURIComponent(id)}`,undefined,signal,sessionId) as {attachment:TeachbackAttachment};
    if(!value?.attachment?.id)throw new Error('附件记录暂时无法读取，请重试。');return value.attachment;
  },
  async waitForAttachment(sessionId:string,attachment:TeachbackAttachment,signal:AbortSignal,onUpdate:(value:TeachbackAttachment)=>void):Promise<TeachbackAttachment>{
    const scope=identity(),deadline=AbortSignal.timeout(150000),active=AbortSignal.any([signal,deadline]);let current=attachment;onUpdate(current);
    try{while(current.status==='PARSING'){await wait(active);checkScope(scope);current=await this.getAttachment(sessionId,current.id,active);onUpdate(current);}return current;}
    catch(error){if(deadline.aborted&&!signal.aborted)throw new Error('本次等待已超时，可稍后重新读取解析结果；文件与讲述已保留。');throw error;}
  },
  async cancelAttachment(sessionId:string,id:string,signal?:AbortSignal):Promise<TeachbackAttachment>{
    const value=await request(`/sessions/${encodeURIComponent(sessionId)}/attachments/${encodeURIComponent(id)}/cancel`,{},signal,sessionId) as {attachment:TeachbackAttachment};
    if(!value?.attachment?.id)throw new Error('附件取消未完成，请重试。');return value.attachment;
  },
  async listForCourse(courseId:string,nodeId?:string,signal?:AbortSignal):Promise<TeachbackSession[]>{
    if(getGuestSessionId())return structuredClone([...guestSessions.values()].filter(session=>session.courseId===courseId&&(!nodeId||session.nodeId===nodeId)));
    const data=await request(`/sessions?courseId=${encodeURIComponent(courseId)}${nodeId?'&nodeId='+encodeURIComponent(nodeId):''}`,undefined,signal) as {sessions?:unknown[]};
    if(!Array.isArray(data.sessions))throw new Error('教学记录无法读取，请重试。');return data.sessions.map(session=>sessionResponse({session}).session).filter(session=>session.courseId===courseId&&(!nodeId||session.nodeId===nodeId));
  },
  async startNode(courseId:string,node:LearningNodeContent,clientRequestId:string,planetId?:string,regionId?:string,signal?:AbortSignal):Promise<TeachbackSession>{
    const scope=identity(),guest=!!getGuestSessionId();
    if(guest&&!planetId)throw new Error('请先生成学习星球，或登录后保存课程。');
    const context=guest?{preview:await getGuestPlanetTeachingPreview(planetId!),node:{id:node.id,name:node.name,description:node.description,parentIds:node.parentIds}}:{nodeId:node.id};checkScope(scope);
    return remember(await request('/sessions',{...context,courseId,...(regionId?{regionId}:{}),clientRequestId},signal));
  },
  async list(planetId:string,regionId:string,signal?:AbortSignal):Promise<TeachbackSession[]>{
    if(getGuestSessionId())return structuredClone([...guestSessions.values()].filter(session=>session.planetId===planetId&&session.regionId===regionId));
    const data=await request(`/sessions?planetId=${encodeURIComponent(planetId)}&regionId=${encodeURIComponent(regionId)}`,undefined,signal) as {sessions?:unknown[]};
    if(!Array.isArray(data.sessions))throw new Error('教学记录无法读取，请重试。');
    return data.sessions.map(session=>sessionResponse({session}).session);
  },
  async start(planetId:string,regionId:string,clientRequestId:string,signal?:AbortSignal):Promise<TeachbackSession>{
    const scope=identity(),guest=!!getGuestSessionId();
    const context=guest?{preview:await getGuestPlanetTeachingPreview(planetId)}:{planetId};checkScope(scope);
    return remember(await request('/sessions',{...context,regionId,clientRequestId},signal));
  },
  async get(id:string,signal?:AbortSignal):Promise<TeachbackSession>{return remember(await request('/sessions/'+encodeURIComponent(id),undefined,signal,id));},
  async waitForReady(session:TeachbackSession,signal:AbortSignal,onUpdate:(session:TeachbackSession)=>void):Promise<TeachbackSession>{
    const scope=identity(),deadline=AbortSignal.timeout(210000),active=AbortSignal.any([signal,deadline]);let current=session;onUpdate(current);
    let failures=0;
    try{
      while(current.status==='RUNNING'){
        await wait(active);checkScope(scope);
        try{current=await this.get(session.id,active);failures=0;onUpdate(current);}
        catch(error){if(active.aborted||!(error as {retryable?:boolean}).retryable||++failures>=3)throw error;}
      }
      return current;
    }catch(error){if(deadline.aborted&&!signal.aborted)throw new Error('等待回应已超时，讲述已保留。请点击“继续读取回应”查看结果。');throw error;}
  },
  async turn(session:TeachbackSession,input:TeachbackTurnInput,signal:AbortSignal,onUpdate:(session:TeachbackSession)=>void):Promise<TeachbackSession>{
    await requireCurrentGuestNode(session);
    const result=await remember(await request('/sessions/'+encodeURIComponent(session.id)+'/turns',input,signal,session.id));
    return this.waitForReady(result,signal,onUpdate);
  },
  async cancel(session:TeachbackSession,input:TeachbackActionInput,signal?:AbortSignal):Promise<TeachbackSession>{return remember(await request('/sessions/'+encodeURIComponent(session.id)+'/cancel',input,signal,session.id));},
  async nextRound(session:TeachbackSession,input:TeachbackActionInput,signal?:AbortSignal):Promise<TeachbackSession>{await requireCurrentGuestNode(session);return remember(await request('/sessions/'+encodeURIComponent(session.id)+'/rounds',input,signal,session.id));},
};
