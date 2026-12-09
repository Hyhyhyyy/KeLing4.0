import { answerPlanetQuestion, emptyPlanetProgress, validatePlanetDraft, completedPlanetRegionIds, parsePlanetWorkProgress, readGenerationFailure, generationFailureText, readGenerationWarnings } from '@keling/shared';
import type { PlanetDraft, PlanetRecord, PlanetFeedback, PlanetResponse, PlanetWorkProgress, GenerationFailure } from '@keling/shared';
import { hostingCredentials, hostingHeaders } from './appPath';
import { getGuestSessionId, subscribeGuestSession } from './guestSession';
import { getGuestWorkspace, handleGuestData } from './guestData';
import type { ModelCredentials } from './modelAccess';

export type { PlanetDraft, PlanetRecord, PlanetFeedback, PlanetResponse, PlanetWorkProgress } from '@keling/shared';
export interface PlanetProvider { id: string; name: string; chatModels: string[]; configured: boolean }
export interface PlanetGeneration { draft: PlanetDraft; draftToken: string; warnings?: GenerationFailure[] }
export interface PlanetRecoveryInput { clarification: string; anchorUrls: string[] }
export interface PlanetInput { subject: string; level?: string; goal?: string; contextMode?: 'auto'|'general'|'internet_culture'; questionCount?: 6|12|18; generateArtwork?:boolean; model?: string; providerId?: string; credentials?: ModelCredentials; recovery?: PlanetRecoveryInput }
export interface PlanetReportContext { subject: string; level: string; goal: string; contextMode: 'auto'|'general'|'internet_culture'; questionCount: 6|12|18; recovery?: PlanetRecoveryInput }
export interface PlanetGenerationReport extends PlanetReportContext { id: string; failure: GenerationFailure; createdAt: string; status: 'recorded' }
export type PlanetProgressListener = (progress: PlanetWorkProgress) => void;
const planetListeners = new Set<() => void>();
let pendingList: { scope: string; promise: Promise<PlanetRecord[]> } | undefined;
export function subscribePlanetChanges(listener: () => void) { planetListeners.add(listener); return () => { planetListeners.delete(listener); }; }
function notifyPlanetChanges() { pendingList = undefined; for (const listener of planetListeners) listener(); }
const base = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '') + '/learning/v1/planets';
const guestPlanets = new Map<string, PlanetRecord>();
const guestDraftTokens = new Map<string,string>();
const guestConfirmations = new Map<string, { fingerprint: string; planetId: string }>();
const pendingConfirmations = new Map<string, {fingerprint:string; promise:Promise<PlanetRecord>}>();
const guestAnswers = new Map<string, {fingerprint:string; result:{planet:PlanetRecord;feedback:PlanetFeedback}}>();
let confirmationQueue: Promise<unknown> = Promise.resolve();
let guestReportKey: string | undefined;
subscribeGuestSession(() => { guestReportKey=undefined; guestPlanets.clear(); guestDraftTokens.clear(); guestConfirmations.clear(); pendingConfirmations.clear(); guestAnswers.clear(); confirmationQueue=Promise.resolve(); notifyPlanetChanges(); });
const scope = () => getGuestSessionId() || `account:${localStorage.getItem('token') || ''}`;
function assertScope(expected: string) { if (scope() !== expected) throw new Error('学习空间已切换，请重新打开星球。'); }
const clientTimeoutError=()=>failureError({code:'CLIENT_TIMEOUT'});
function failureError(payload:unknown):Error {
  const object=payload&&typeof payload==='object'?payload as Record<string,unknown>:{};
  const detail=object.failure&&typeof object.failure==='object'?object.failure as Record<string,unknown>:undefined;
  const structured=typeof detail?.code==='string';
  if(!structured&&object.code==='UNAUTHORIZED')return Object.assign(new Error('登录已失效，请重新登录。'),{code:'AUTH_REQUIRED',failure:readGenerationFailure({code:'AUTH_REQUIRED'})});
  const failure=readGenerationFailure(!structured&&object.code==='INSUFFICIENT_RESEARCH'?{...object,code:'RESEARCH_INSUFFICIENT'}:payload);
  return Object.assign(new Error(generationFailureText(failure)),{code:failure.code,failure});
}
export function planetError(error: unknown): string { return error instanceof Error ? error.message : '操作未完成，请重试。'; }
export function planetFailure(error: unknown): GenerationFailure { return readGenerationFailure(error); }
/** Browser-side input guard only. The server independently validates URLs and searches their contents. */
export function normalizePlanetRecovery(value: PlanetRecoveryInput): PlanetRecoveryInput {
  const clarification=value.clarification.trim();
  if(clarification.length>1200)throw new Error('补充语境最多 1200 字，请精简后再试。');
  if(value.anchorUrls.length>3)throw new Error('资料链接最多 3 条。');
  const anchorUrls=[...new Set(value.anchorUrls.map(raw=>{
    let normalized:string;
    try {
      const url=new URL(raw.trim()),host=url.hostname.toLowerCase();
      if(!['http:','https:'].includes(url.protocol)||url.username||url.password||!host.includes('.')||host.endsWith('.')||/^[\d.]+$/.test(host)||host.includes(':')||/(^|\.)(localhost|local|internal|lan|home|test|invalid|example|onion)$/.test(host))throw new Error();
      url.hash='';url.pathname=url.pathname.replace(/\/+$/,'')||'/';normalized=url.href;
    }catch{throw new Error('请填写公开网页的完整 http 或 https 链接，不支持本机、内网或带登录信息的地址。');}
    if(normalized.length>300)throw new Error('每条资料链接最多 300 字符，请改用较短的公开页面地址。');
    return normalized;
  }))];
  return {clarification,anchorUrls};
}
export interface RecoveryFields { meaning: string; learning: string; links: string }
export const emptyRecoveryFields:RecoveryFields={meaning:'',learning:'',links:''};
export function recoveryFromFields(fields:RecoveryFields):PlanetRecoveryInput|undefined {
  const meaning=fields.meaning.trim(),learning=fields.learning.trim();
  const clarification=[meaning&&`主题含义：${meaning}`,learning&&`想学内容：${learning}`].filter(Boolean).join('\n');
  const anchorUrls=fields.links.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
  return clarification||anchorUrls.length?normalizePlanetRecovery({clarification,anchorUrls}):undefined;
}
export function recoveryFieldsFromInput(input?:PlanetRecoveryInput):RecoveryFields {
  if(!input)return {...emptyRecoveryFields};
  if(input.clarification.startsWith('想学内容：'))return {meaning:'',learning:input.clarification.slice(5),links:input.anchorUrls.join('\n')};
  const match=input.clarification.match(/^主题含义：([^]*?)(?:\n想学内容：([^]*))?$/);
  return {meaning:match?match[1]:input.clarification,learning:match?.[2]||'',links:input.anchorUrls.join('\n')};
}
export function recoveryRoute(failure:GenerationFailure) {
  if(failure.code==='AUTH_REQUIRED')return {title:'需要重新登录',action:'登录后重试',message:'先登录，再重新开启这次探索。',target:'login',expand:false};
  if(['configuration','access'].includes(failure.category))return {title:'检查模型连接',action:'调整模型后重试',message:'请检查当前所选模型与连接权限。',target:'model',expand:false};
  if(['not_found','input','conflict'].includes(failure.category))return {title:'核对生成设置',action:'核对输入后重试',message:'回到探索表单，核对主题与当前设置。',target:'input',expand:false};
  if(['timeout','network','rate_limit'].includes(failure.category)||failure.code==='RESEARCH_UNAVAILABLE')return {title:'网络或检索暂不可用',action:'继续搜索',message:'本次检索未完成，可继续搜索或补充资料。',target:'',expand:false};
  if(failure.category==='review'||failure.code==='CONTENT_REVIEW_INVALID')return {title:'生成内容需要核对',action:'补充资料，重新搜索',message:'补充明确的主题含义或公开资料链接，再次检索。',target:'',expand:true};
  return {title:'暂未生成可用内容',action:'补充语境，重新探索',message:'补充想了解的具体内容，再让星芽重新检索。',target:'',expand:true};
}

function reportHeaders():Record<string,string> {
  if(!getGuestSessionId())return {};
  guestReportKey??=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
  return {'X-Planet-Report-Key':guestReportKey};
}
/** Explicit allowlist: model credentials and arbitrary error strings never enter a support record. */
function reportContext(input: PlanetReportContext): PlanetReportContext {
  return {subject:input.subject.trim(),level:input.level.trim(),goal:input.goal.trim(),contextMode:input.contextMode,questionCount:input.questionCount,...(input.recovery?{recovery:normalizePlanetRecovery(input.recovery)}:{})};
}
function readReport(value:unknown):PlanetGenerationReport {
  if(!value||typeof value!=='object')throw new Error('待探索记录无法读取，请重新读取。');
  const x=value as Record<string,unknown>;
  if(typeof x.id!=='string'||!x.id||typeof x.subject!=='string'||!x.subject||typeof x.level!=='string'||typeof x.goal!=='string'||!['auto','general','internet_culture'].includes(String(x.contextMode))||![6,12,18].includes(Number(x.questionCount))||typeof x.createdAt!=='string'||!Number.isFinite(Date.parse(x.createdAt))||x.status!=='recorded')throw new Error('待探索记录无法读取，请重新读取。');
  if(x.recovery&&(!(typeof x.recovery==='object')||!('clarification' in x.recovery)||typeof x.recovery.clarification!=='string'||!('anchorUrls'in x.recovery)||!Array.isArray(x.recovery.anchorUrls)||!x.recovery.anchorUrls.every(url=>typeof url==='string')))throw new Error('待探索记录中的补充资料无法读取。');
  return {...reportContext(x as unknown as PlanetReportContext),id:x.id,status:'recorded',createdAt:x.createdAt,failure:readGenerationFailure({failure:x.failure})};
}
export async function planetRequest<T>(path: string, body?: unknown, signal?: AbortSignal, extraHeaders: Record<string,string> = {}): Promise<T> {
  const identity = scope(), guest = getGuestSessionId(), token = guest ? null : localStorage.getItem('token');
  let response: Response;
  try { response = await fetch(base + path, { method: body === undefined ? 'GET' : 'POST', headers: { ...hostingHeaders(), ...extraHeaders, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, credentials: hostingCredentials, cache: 'no-store', redirect: 'error', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(120000)]) : AbortSignal.timeout(120000), ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); }
  catch(error) { assertScope(identity); if(signal?.aborted)throw new Error('已停止等待。');if(error&&typeof error==='object'&&'name' in error&&error.name==='TimeoutError')throw clientTimeoutError();throw failureError({code:'CLIENT_NETWORK'}); }
  const data = await response.json().catch(() => null);
  assertScope(identity);
  if (!response.ok) {
    if(response.status===401&&typeof data?.code!=='string'&&typeof data?.failure?.code!=='string')throw Object.assign(new Error('登录状态未获验证，请重新登录后再试。'),{code:'AUTH_REQUIRED',failure:readGenerationFailure({code:'AUTH_REQUIRED'})});
    throw failureError(data);
  }
  if (!data) throw new Error('星球响应无法读取，请重试。');
  return data as T;
}
type GenerationJob = {jobId:string;jobToken?:string;status:'RUNNING'|'SUCCEEDED'|'FAILED';draft?:PlanetDraft;draftToken?:string;planet?:PlanetRecord;code?:string;failure?:unknown;warnings?:unknown;progress?:unknown};
function progressReporter(onProgress?:PlanetProgressListener) { let revision=-1; return (result:unknown) => { const value=result&&typeof result==='object'&&'progress' in result?parsePlanetWorkProgress(result.progress):undefined; if(value&&value.revision>revision){revision=value.revision;onProgress?.(value);} }; }
async function waitForPoll(signal:AbortSignal) {
  if(signal.aborted)throw new Error('已停止等待。');
  await new Promise<void>((resolve,reject)=>{
    const cancel=()=>{clearTimeout(timer);reject(new Error('已停止等待。'));};
    const timer=setTimeout(()=>{signal.removeEventListener('abort',cancel);resolve();},1500);
    signal.addEventListener('abort',cancel,{once:true});
  });
}
async function regeneration(path:string,body:unknown,signal?:AbortSignal,onProgress?:PlanetProgressListener):Promise<Partial<PlanetGeneration>&{planet?:PlanetRecord}>{
 const identity=scope(),deadline=AbortSignal.timeout(600000),active=signal?AbortSignal.any([signal,deadline]):deadline;
 try{
  const report=progressReporter(onProgress);
  let result=await planetRequest<GenerationJob|PlanetGeneration|{planet:PlanetRecord}>(path,body,active);report(result);
  if('jobId' in result){const {jobId,jobToken}=result;while('status' in result&&result.status==='RUNNING'){await waitForPoll(active);assertScope(identity);result=await planetRequest<GenerationJob>('/generation-jobs/'+encodeURIComponent(jobId),undefined,active,jobToken?{'X-Planet-Job-Token':jobToken}:{});report(result);}if('status' in result&&result.status==='FAILED')throw failureError(result);}
  assertScope(identity);return {...result,warnings:readGenerationWarnings(result)};
 }catch(error){if(deadline.aborted&&!signal?.aborted)throw clientTimeoutError();throw error;}
}
export const planetAPI = {
  catalog: (signal?: AbortSignal) => planetRequest<{ providers: PlanetProvider[] }>('/catalog', undefined, signal),
  async generationReports(signal?:AbortSignal):Promise<PlanetGenerationReport[]> {
    const result=await planetRequest<{reports:unknown[]}>('/generation-reports',undefined,signal,reportHeaders());
    if(!Array.isArray(result.reports))throw new Error('待探索记录无法读取，请重新读取。');
    return result.reports.map(readReport);
  },
  async reportGeneration(input:PlanetReportContext,failure:GenerationFailure,clientRequestId:string,signal?:AbortSignal):Promise<PlanetGenerationReport> {
    const safe=readGenerationFailure({failure});
    const result=await planetRequest<{report:unknown}>('/generation-reports',{...reportContext(input),clientRequestId,failure:{code:safe.code,...(safe.stage?{stage:safe.stage}:{}),...(safe.reasons?{reasons:safe.reasons}:{})}},signal,reportHeaders());
    return readReport(result.report);
  },
  async generate(input: PlanetInput, signal?: AbortSignal, onProgress?:PlanetProgressListener):Promise<PlanetGeneration> {
    const identity=scope(),deadline=AbortSignal.timeout(600000),active=signal?AbortSignal.any([signal,deadline]):deadline;
    try {
      const report=progressReporter(onProgress);
      let result=await planetRequest<PlanetGeneration|GenerationJob>('/generate',{...input,...(input.recovery?{recovery:normalizePlanetRecovery(input.recovery)}:{})},active);report(result);
      if('jobId' in result){
        const {jobId,jobToken}=result;
        while('status' in result&&result.status==='RUNNING'){
          await waitForPoll(active);assertScope(identity);
          result=await planetRequest<GenerationJob>('/generation-jobs/'+encodeURIComponent(jobId),undefined,active,jobToken?{'X-Planet-Job-Token':jobToken}:{});report(result);
        }
        if('status' in result&&result.status==='FAILED')throw failureError(result);
      }
      assertScope(identity);
      try { const draft=validatePlanetDraft(result.draft);if(typeof result.draftToken!=='string'||!result.draftToken)throw new Error();const warnings=readGenerationWarnings(result);return {draft,draftToken:result.draftToken,...(warnings.length?{warnings}:{})}; }
      catch { throw failureError({code:'INVALID_PLANET'}); }
    }catch(error){if(deadline.aborted&&!signal?.aborted)throw clientTimeoutError();throw error;}
  },
  async regeneratePreview(generation:PlanetGeneration,kind:'question'|'artwork'|'similar',instruction:string,clientRequestId:string,questionId?:string,signal?:AbortSignal,onProgress?:PlanetProgressListener):Promise<PlanetGeneration>{
    const result=await regeneration('/regenerate-preview',{draft:generation.draft,draftToken:generation.draftToken,kind,instruction,clientRequestId,...(questionId?{questionId}:{})},signal,onProgress);
    const draft=validatePlanetDraft(result.draft);if(typeof result.draftToken!=='string'||!result.draftToken)throw new Error('调整结果无法校验，原内容已保留。');const warnings=readGenerationWarnings(result);return {draft,draftToken:result.draftToken,...(warnings.length?{warnings}:{})};
  },
  async regenerate(id:string,kind:'question'|'artwork'|'similar',instruction:string,clientRequestId:string,questionId?:string,signal?:AbortSignal,onProgress?:PlanetProgressListener):Promise<PlanetRecord>{
    if(!getGuestSessionId()){
      const result=await regeneration('/'+encodeURIComponent(id)+'/regenerate',{kind,instruction,clientRequestId,...(questionId?{questionId}:{})},signal,onProgress);
      if(!result.planet)throw new Error('调整结果无法读取，原内容已保留。');validatePlanetDraft(result.planet.draft);notifyPlanetChanges();return result.planet;
    }
    const identity=scope(),stored=await this.get(id),token=guestDraftTokens.get(id);if(!token)throw new Error('星球预览已过期，请重新生成。');
    const result=await this.regeneratePreview({draft:stored.draft,draftToken:token},kind,instruction,clientRequestId,questionId,signal,onProgress);assertScope(identity);
    if(result.draft.id!==stored.draft.id||JSON.stringify(guestPlanets.get(id)?.draft)!==JSON.stringify(stored.draft))throw new Error('星球内容已变更，请刷新后重新调整。');
    const answers={...stored.progress.answers};if(kind==='question'&&questionId)delete answers[questionId];
    const updated:PlanetRecord={...stored,draft:result.draft,updatedAt:new Date().toISOString(),progress:{answers,completedRegionIds:completedPlanetRegionIds(result.draft,answers)}};
    guestPlanets.set(id,updated);guestDraftTokens.set(id,result.draftToken);notifyPlanetChanges();return structuredClone(updated);
  },
  async list(): Promise<PlanetRecord[]> {
    const identity=scope();
    if(pendingList?.scope===identity)return pendingList.promise;
    const promise=(async()=>{if(getGuestSessionId()){const w=getGuestWorkspace();return structuredClone([...guestPlanets.values()].filter(p=>w.courses.some(c=>c.id===p.courseId&&!c.isArchived)));}return(await planetRequest<{planets:PlanetRecord[]}>('')).planets;})();
    const entry={scope:identity,promise};pendingList=entry;
    try{return await promise;}finally{if(pendingList===entry)pendingList=undefined;}
  },
  async get(id: string): Promise<PlanetRecord> { if (getGuestSessionId()) { const p=guestPlanets.get(id);if(!p||!getGuestWorkspace().courses.some(c=>c.id===p.courseId&&!c.isArchived))throw new Error('这颗星球已不在当前学习空间。');return structuredClone(p); } return (await planetRequest<{planet:PlanetRecord}>('/'+encodeURIComponent(id))).planet; },
  async confirm(generation: PlanetGeneration, clientRequestId: string): Promise<PlanetRecord> {
    const draft=validatePlanetDraft(generation.draft);
    if (!getGuestSessionId()) {const result=await planetRequest<{planet:PlanetRecord}>('/confirm',{draft:generation.draft,draftToken:generation.draftToken,clientRequestId});notifyPlanetChanges();return result.planet;}
    const fingerprint=JSON.stringify({draft:generation.draft,draftToken:generation.draftToken}), previous=guestConfirmations.get(clientRequestId), pending=pendingConfirmations.get(clientRequestId);
    if(previous){if(previous.fingerprint!==fingerprint)throw new Error('确认请求已用于另一颗星球。');return this.get(previous.planetId);}
    if(pending){if(pending.fingerprint!==fingerprint)throw new Error('确认请求已用于另一颗星球。');return pending.promise;}
    const identity=scope();
    const operation=confirmationQueue.catch(()=>undefined).then(async()=>{
      assertScope(identity);
      const existing=guestPlanets.get(draft.id);
      if(existing){if(JSON.stringify(existing.draft)!==JSON.stringify(draft))throw new Error('星球标识已使用，请重新生成。');return structuredClone(existing);}
      const w=getGuestWorkspace(),snapshot=structuredClone(w);
      try {
        const {course}=await handleGuestData('POST','/courses',{name:draft.subject,code:'AI_PLANET',teacher:'',planetStyleIndex:draft.planetStyleIndex}) as {course:{id:string}};assertScope(identity);
        const ids=new Map<string,string>();
        if(draft.knowledgeGraph){
          for(const n of draft.knowledgeGraph.nodes){assertScope(identity);const result=await handleGuestData('POST',`/knowledge/${course.id}/nodes`,{name:n.title,description:n.summary,parentIds:[]}) as {node:{id:string}};ids.set(n.id,result.node.id);}
          for(const n of draft.knowledgeGraph.nodes){const parents=draft.knowledgeGraph.edges.filter(e=>e.kind==='hierarchy'&&e.target===n.id).map(e=>ids.get(e.source)!);if(parents.length){assertScope(identity);await handleGuestData('PUT',`/knowledge/node/${ids.get(n.id)}`,{parentIds:parents});}}
        }else for(const r of draft.regions){assertScope(identity);const result=await handleGuestData('POST',`/knowledge/${course.id}/nodes`,{name:r.title,description:r.lesson,parentIds:r.prerequisiteIds.map(id=>ids.get(id))}) as {node:{id:string}};ids.set(r.id,result.node.id);}
        assertScope(identity);await handleGuestData('POST','/tasks',{title:`探索：${draft.regions[0].title}`,description:draft.regions[0].description,courseId:course.id,type:'DEEP_EXPLORATION',estimatedMinutes:draft.regions[0].estimatedMinutes,rewards:{energy:0,crystals:0,exp:0}});assertScope(identity);
        const now=new Date().toISOString(),p:PlanetRecord={id:draft.id,courseId:course.id,draft:structuredClone(draft),progress:emptyPlanetProgress(),createdAt:now,updatedAt:now};guestPlanets.set(p.id,p);guestDraftTokens.set(p.id,generation.draftToken);guestConfirmations.set(clientRequestId,{fingerprint,planetId:p.id});return structuredClone(p);
      } catch(error){if(scope()===identity)Object.assign(w,snapshot);throw error;}
    });
    pendingConfirmations.set(clientRequestId,{fingerprint,promise:operation});confirmationQueue=operation;
    try{const result=await operation;notifyPlanetChanges();return result;}finally{if(pendingConfirmations.get(clientRequestId)?.promise===operation)pendingConfirmations.delete(clientRequestId);}
  },
  async answer(id:string,questionId:string,value:number|PlanetResponse,clientRequestId:string):Promise<{planet:PlanetRecord;feedback:PlanetFeedback}>{
    const response=typeof value==='number'?{selectedIndex:value}:value;
    if(!getGuestSessionId()){const result=await planetRequest<{planet:PlanetRecord;feedback:PlanetFeedback}>('/'+encodeURIComponent(id)+'/answers',{questionId,...response,clientRequestId});window.dispatchEvent(new Event('keling:learning-changed'));return result;}
    const identity=scope(),fingerprint=JSON.stringify([id,questionId,response]);
    const stored=guestPlanets.get(id);
    if(!stored||!getGuestWorkspace().courses.some(c=>c.id===stored.courseId&&!c.isArchived))throw new Error('这颗星球已不在当前学习空间。');
    const p=structuredClone(stored);assertScope(identity);
    const previous=guestAnswers.get(clientRequestId);
    if(previous){if(previous.fingerprint!==fingerprint)throw new Error('提交请求已用于另一条回答。');return structuredClone(previous.result);}
    const result=answerPlanetQuestion(p.draft,p.progress,questionId,response);p.progress=result.progress;p.updatedAt=new Date().toISOString();guestPlanets.set(id,p);
    const output={planet:structuredClone(p),feedback:result.feedback};guestAnswers.set(clientRequestId,{fingerprint,result:structuredClone(output)});window.dispatchEvent(new Event('keling:learning-changed'));return output;
  },
};

/** Read the existing signed visitor snapshot for an independent teaching session. */
export async function getGuestPlanetTeachingPreview(id: string): Promise<PlanetGeneration> {
  if (!getGuestSessionId()) throw new Error('当前不是游客学习空间。');
  const identity=scope(),planet=await planetAPI.get(id),draftToken=guestDraftTokens.get(id);
  assertScope(identity);
  if (!draftToken) throw new Error('本次星球预览已过期，请重新打开学习星球。');
  return {draft:structuredClone(planet.draft),draftToken};
}

export function guestPlanetAnswerReceipts(id:string){return [...guestAnswers.entries()].filter(([,entry])=>entry.result.planet.id===id).map(([requestId,entry])=>({requestId,questionId:JSON.parse(entry.fingerprint)[1] as string,...structuredClone(entry.result)}));}
