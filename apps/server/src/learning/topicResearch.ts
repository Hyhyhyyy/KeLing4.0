import { enabled, workflow } from '../agentarts/capabilities';
import { planetSubstage } from './planetWork';
import type { GenerationFailure, PlanetResearch, PlanetSource } from '@keling/shared';
import { publicGenerationError } from './generationErrors';

export type PlanetRecoveryContext = { clarification:string; anchorUrls:string[] };
export type TopicResearchInput = { subject:string; level:string; goal:string; contextMode?:'auto'|'general'|'internet_culture';purpose?:'learning'|'artwork';recovery?:PlanetRecoveryContext };
export type TopicSearchProvider = (query:string, signal:AbortSignal)=>Promise<unknown>;
let provider:TopicSearchProvider|undefined;
/** Registration is restricted to the trusted deployment adapter, never an HTTP input. */
export function registerTopicResearchProvider(value:TopicSearchProvider|undefined){provider=value;}
const clean=(value:unknown,max:number)=>typeof value==='string'?value.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,max):'';

export function safeSourceUrl(value:unknown):string|undefined{
 if(typeof value!=='string'||value.length>2000)return;
 try{const url=new URL(value),host=url.hostname.toLowerCase();
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password||!host.includes('.')||host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local')||host.endsWith('.internal')||host.includes(':')||/^\d+(?:\.\d+)*$/.test(host))return;
  url.hash='';return url.href;
 }catch{return;}
}
/** Search anchors are public webpage identifiers, never arbitrary fetch destinations. */
export function normalizeResearchAnchor(value:unknown):string|undefined{
 const safe=safeSourceUrl(value);if(!safe)return;
 const url=new URL(safe);
 if(/\.(?:test|invalid|example|onion)$/.test(url.hostname))return;
 url.pathname=url.pathname.replace(/\/+$/,'')||'/';return url.href;
}

/** Uses the official search response, not model-created citations or URLs. */
export function normalizeSearchResults(raw:unknown):Omit<PlanetSource,'id'>[]{
 if(!raw||typeof raw!=='object'||!('results'in raw)||!Array.isArray(raw.results))throw new Error('Search result contract invalid');
 return raw.results.slice(0,20).flatMap((item:unknown)=>{
  if(!item||typeof item!=='object')return [];
  const x=item as Record<string,unknown>,url=safeSourceUrl(x.url),title=clean(x.title,180),snippet=clean(x.summary,1800),publishedAt=clean(x.publish_time,80);
  if(!url||!title||snippet.length<20)return [];
  return [{title,url,snippet,...(publishedAt?{publishedAt}:{})}];
 });
}

export function topicQueries(input:TopicResearchInput):{intent:string;queries:string[]}{
 const subject=clean(input.subject,80),clarification=clean(input.recovery?.clarification,160),goal=clean(input.goal,clarification?70:180)+(clarification?' 用户说明：'+clarification:'');
 if(input.purpose==='artwork')return {intent:'按已确认语境识别关键词相关的主要事物及其可视形态，优先原作者、机构或官方原始资料。角色、实物、场景、结构都可作为原型，不把所有主题当角色；不把网页标题自称官方当权威。',queries:[`${subject} ${goal} 主要事物 原型 外观 结构 原始资料 图片`,`${subject} ${goal} 标志性形态 官方介绍 视觉特征`].map(q=>q.slice(0,300))};
 const internet=input.contextMode==='internet_culture'||(input.contextMode!=='general'&&/网梗|流行语|二创|抽象文化|抽象梗|网络抽象|互联网抽象|网络文化|互联网文化|网络用语|整活|meme|梗学/i.test(subject+' '+goal));
 const domain=subject+' '+goal;
 if(!internet&&/音乐剧|歌剧|舞台剧|话剧|剧院|剧场|戏剧|舞剧|musical|theatre|theater/i.test(domain))return {intent:'辨析舞台表演、具体作品、版本与制作语境；音乐剧不缩减为普通音乐作品。优先剧院、制作方、主创原始访谈或节目册，结合专业机构及可靠媒体，区分原作、改编和评论；日期与演出安排按对应版本核对。',queries:[`${subject} ${goal} 舞台 表演形式 作品 入门 剧院 制作方`,`${subject} ${goal} 主创访谈 节目册 专业媒体 版本 评价`].map(q=>q.slice(0,300))};
 if(!internet&&/飞盘|赛事|赛季|世界杯|奥运|运动|体育|足球|篮球|网球|排球|羽毛球|乒乓|棒球|橄榄球|高尔夫|滑雪|攀岩|跑步|游泳|ultimate|frisbee|tournament/i.test(domain))return {intent:'辨析运动项目、不同玩法、赛事与规则版本，不把同名玩法强定为唯一规则。优先协会、规则发布机构、赛事主办方发布的正式原文和有日期版本，不能以媒体概括或常识替代具体条款。涉及赛季/年份时按给定年份核对适用范围，区分当季规则和历史记录；只有检索摘录时不声称已阅读规则全文。',queries:[`${subject} 协会 官方规则 玩法 分类 入门 ${goal}`,`${subject} 赛事 主办方 规则版本 日期 发布机构 正式规则 原文 生效 rules regulations ${goal}`].map(q=>q.slice(0,300))};
 const intent=internet?'辨析网络流行语、社群用法与原作含义；区分可查事实、解释和争议，不把戏谑当学术定义。':input.contextMode==='general'?'依据标准概念和可靠资料解释主题，同时说明相邻概念与适用边界。':'先辨析主题的常见含义、专业用法与网络语境；不要未经辨析就把抽象主题当作唯一原作或正式学科。';
 const queries=internet?[`${subject} 网络流行语 梗 二创 含义 用法 ${goal}`,`${subject} 原作 原作者 二创 语境 出处 争议 误区 ${goal}`]:input.contextMode==='general'?[`${subject} 定义 原理 可靠资料 ${goal}`,`${subject} ${goal} 原始介绍 专业机构 实践 应用 可靠媒体 常见误区`]:[`${subject} 含义 不同语境 原义与网络用法 入门 ${goal}`,`${subject} ${goal} 原始出处 专业机构 创作者 可靠媒体 实践 争议`];
 return {intent,queries:queries.map(q=>q.slice(0,300))};
}

/** A different query is used at most once; source count is never padded with duplicate URLs. */
export function topicFallbackQuery(input:TopicResearchInput){const subject=clean(input.subject,80),goal=clean(input.goal,input.recovery?.clarification?60:140),clarification=clean(input.recovery?.clarification,120);return `${subject} ${goal} ${clarification} ${input.purpose==='artwork'?'主要对象 外形 实物照片 原始介绍':'入门指南 基本概念 不同用法 资料原文 实践说明'}`.slice(0,300);}

export async function researchTopic(input:TopicResearchInput,signal:AbortSignal=new AbortController().signal,search:TopicSearchProvider|undefined=enabled('search')?((query,active)=>workflow('search',{query},active)):provider):Promise<PlanetResearch&{failure?:GenerationFailure}>{
 const report=(key:'queries'|'search'|'normalize'|'fallback'|'merge'|'assess')=>{signal.throwIfAborted();planetSubstage(`${input.purpose==='artwork'?'visual_prepare':'research'}_${key}`);};
 report('queries');
 const planned=topicQueries(input),anchors=(input.recovery?.anchorUrls||[]).map(normalizeResearchAnchor);
 if(anchors.some(url=>!url||url.length>300))return {status:'insufficient',intent:planned.intent,sources:[],queries:[],searchedAt:new Date().toISOString()};
 const requested=[...new Set(anchors as string[])];
 const queries=requested.length?[planned.queries[0],...requested]:planned.queries;
 const intent=planned.intent+(input.recovery?' 用户补充仅用于选择语境和检索方向，不是权威证据；锚点只在实际搜索命中该页且有摘录时纳入，不能把同站其他页当作已读该链接。':'');
 const base={intent,queries:[...queries],searchedAt:new Date().toISOString()};
 signal.throwIfAborted();
 if(!search)return {...base,status:'unavailable',sources:[]};
 const totalSignal=AbortSignal.any([signal,AbortSignal.timeout(60000)]),searchSignal=AbortSignal.any([totalSignal,AbortSignal.timeout(40000)]);
 const perform=(query:string,active:AbortSignal)=>new Promise<unknown>((resolve,reject)=>{
  const aborted=()=>reject(active.reason);active.addEventListener('abort',aborted,{once:true});
  if(active.aborted){aborted();return;}
  Promise.resolve().then(()=>search(query,active)).then(resolve,reject).finally(()=>active.removeEventListener('abort',aborted));
 });
 report('search');
 const results=await Promise.allSettled(queries.map(query=>perform(query,searchSignal)));
 report('normalize');
 signal.throwIfAborted();
 const urls=new Set<string>(),sources:PlanetSource[]=[],ranked:Omit<PlanetSource,'id'>[][]=[],failures:GenerationFailure[]=[];let succeeded=0;
 const ingest=(result:PromiseSettledResult<unknown>)=>{
  if(result.status!=='fulfilled'){failures.push(publicGenerationError(result.reason,'research','RESEARCH_UNAVAILABLE').failure);return;}
  try{const rows=normalizeSearchResults(result.value);succeeded++;ranked.push(rows);
  }catch{failures.push(publicGenerationError({code:'INVALID_RESPONSE'},'research').failure);}
 };
 results.forEach(ingest);
 const uniqueCount=()=>new Set(ranked.flat().map(row=>row.url)).size;
 const terminal=failures.some(item=>['PROVIDER_AUTH','PROVIDER_LIMIT','NOT_CONFIGURED','AUTH_REQUIRED','MODEL_NOT_ALLOWED','UNSUPPORTED_PROVIDER'].includes(item.code));
 const recoverable=succeeded>0||failures.length>0&&failures.every(item=>['NETWORK','TIMEOUT'].includes(item.code));
 if(!requested.length&&uniqueCount()<2&&!terminal&&recoverable&&!totalSignal.aborted){
  report('fallback');
  const fallback=topicFallbackQuery(input);base.queries.push(fallback);
  (await Promise.allSettled([perform(fallback,AbortSignal.any([totalSignal,AbortSignal.timeout(20000)]))])).forEach(ingest);
  signal.throwIfAborted();
 }
 // Preserve every verified anchor before rank interleaving can fill the ten-source budget.
 const anchorRows=requested.map(url=>ranked.flat().find(row=>normalizeResearchAnchor(row.url)===url));
 const anchorMissing=anchorRows.some(row=>!row);
 report('merge');
 for(const row of anchorRows)if(row&&!urls.has(row.url)){urls.add(row.url);sources.push({...row,id:`s${sources.length+1}`});}
 // Interleave ranks so a full first query cannot crowd out every result from the second intent.
 for(let rank=0;sources.length<10&&ranked.some(rows=>rank<rows.length);rank++){
  for(const rows of ranked){const row=rows[rank];if(!row||urls.has(row.url))continue;urls.add(row.url);sources.push({...row,id:`s${sources.length+1}`});if(sources.length===10)break;}
 }
 const failure=!succeeded&&failures.length&&failures.every(item=>item.code===failures[0].code)?failures[0]:undefined;
 // A substantial single excerpt is a bounded candidate, never proof of authority or a full-page read.
 const singleCandidate=sources.length===1&&sources[0].snippet.length>=600;
 const summary=anchorMissing?'用户提供的部分链接尚未被本次搜索命中原页面及有效摘录；同站其他页不能代替，未读取或引用未命中的链接。':singleCandidate?'本次只有一条较完整的检索摘录，没有独立交叉来源；摘录长度不代表权威，也不代表已阅读全文。仅围绕该材料能直接支持的有限范围组织课程和材料理解，逐项保留来源身份与不确定性；不足以支撑所选内容时明确拒绝，不能补造第二条来源。':undefined;
 report('assess');
 return {...base,status:!succeeded?'unavailable':anchorMissing?'insufficient':sources.length>=2||singleCandidate?'grounded':'insufficient',sources,...(summary?{summary}:{}),...(failure?{failure}:{})};
}
