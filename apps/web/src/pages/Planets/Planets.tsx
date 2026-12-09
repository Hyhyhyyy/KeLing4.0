import {startCreation} from '../../services/planetCreations';
import {CreatingPlanets} from './CreatingPlanets';
import {setNotebookPlanet} from '../../services/planetNotebook';
import { PlanetNotebook } from './PlanetNotebook';
import { PlanetQuestionMaterials } from './PlanetQuestionMaterials';
import { CourseGraphView } from '../../components/CourseGraphView';
import { StudyTimerPanel } from '../../components/StudyTimerPanel';
import { openStory } from '../../services/story';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { generationFailureText, type GenerationFailure, type PlanetWorkProgress } from '@keling/shared';
import { getGuestSessionId } from '../../services/guestSession';
import { PlanetRecovery, PendingPlanets } from './PlanetRecovery';
import { PlanetWork } from './PlanetWork';
import { PlanetLearningPath, type PlanetLearningStage } from './PlanetLearningPath';
import { PlanetTeaching } from './PlanetTeaching';
import { useCoursePlanets } from '../../services/useCoursePlanets';
import { PlanetArtwork } from './PlanetArtwork';
import { PlanetRegenerate } from './PlanetRegenerate';
import { PlanetSimilar } from './PlanetSimilar';
import { QuestionSources } from './PlanetResearch';
import { ModuleTitle, TitleMascot } from '../../components/ModuleTitle';
import { NavigationArrow, SelectFrame } from '../../components/NavigationArrow';
import ModelAccessPanel from '../../components/ModelAccessPanel';
import { appPath } from '../../services/appPath';
import { useAppStore } from '../../store/useAppStore';
import { useModelAccess } from '../../services/modelAccess';
import { seedGuestSample } from '../../services/guestData';
import { planetAPI, planetError, planetFailure, emptyRecoveryFields, recoveryFromFields, recoveryFieldsFromInput, type RecoveryFields } from '../../services/planets';
import type { PlanetGeneration, PlanetProvider, PlanetRecord, PlanetReportContext, PlanetGenerationReport } from '../../services/planets';
import { taskAPI } from '../../services/api';
import { PlanetResearch } from './PlanetResearch';
import { PlanetGraphPreview } from './PlanetGraphPreview';
import { PlanetPractice, type PracticeRecord } from './PlanetPractice';

import './Planets.css';

export function PlanetStart() {
  const {user,isGuest}=useAppStore();
  return <PlanetStartWorkspace key={isGuest?getGuestSessionId()||'guest':user?.id||'signed-out'}/>;
}
function PlanetStartWorkspace() {
  const navigate=useNavigate(), [query]=useSearchParams(), {user,loadCourses,loadTasks}=useAppStore();
  const [subject,setSubject]=useState(query.get('subject')||''),[level,setLevel]=useState('初学者'),[goal,setGoal]=useState('');
  const [providers,setProviders]=useState<PlanetProvider[]>([]),[selection,setSelection]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[draft,setDraft]=useState<PlanetGeneration|null>(null);
  const [contextMode,setContextMode]=useState<'auto'|'general'|'internet_culture'>('auto'),[questionCount,setQuestionCount]=useState<6|12|18>(12);
  const [progress,setProgress]=useState<PlanetWorkProgress>();
  const [generating,setGenerating]=useState(false),[confirming,setConfirming]=useState(false);
  const [failed,setFailed]=useState<{input:PlanetReportContext;failure:GenerationFailure}|null>(null),[recoveryFields,setRecoveryFields]=useState<RecoveryFields>({...emptyRecoveryFields});
  const [recoveryOpen,setRecoveryOpen]=useState(false),[recoveryError,setRecoveryError]=useState(''),[recording,setRecording]=useState(false),[recorded,setRecorded]=useState(false);
  const [reports,setReports]=useState<PlanetGenerationReport[]>([]),[reportsError,setReportsError]=useState(''),[reportsReload,setReportsReload]=useState(0);
  const mounted=useRef(true);useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  const creationRequest=useRef(crypto.randomUUID()),creationFingerprint=useRef('');
  const operation=useRef(false),reportRequest=useRef({fingerprint:'',id:''}),reportAbort=useRef<AbortController|null>(null);
  const access=useModelAccess(), abort=useRef<AbortController|null>(null), confirmation=useRef('');
  useEffect(()=>{const a=new AbortController();void planetAPI.catalog(a.signal).then(r=>setProviders(r.providers.filter(p=>p.configured))).catch(e=>{if(!a.signal.aborted)setError(planetError(e));});return()=>{a.abort();reportAbort.current?.abort();};},[]);
  useEffect(()=>{const a=new AbortController();void planetAPI.generationReports(a.signal).then(value=>{if(!a.signal.aborted){setReports(previous=>[...previous,...value.filter(item=>!previous.some(saved=>saved.id===item.id))]);setReportsError('');}}).catch(e=>{if(!a.signal.aborted)setReportsError('待探索记录暂时无法读取。'+planetError(e));});return()=>a.abort();},[reportsReload]);
  function updateRecovery(value:RecoveryFields){setRecoveryFields(value);setRecoveryError('');setRecorded(false);}
  function restoreReport(report:PlanetGenerationReport){if(operation.current||busy)return;setSubject(report.subject);setLevel(report.level);setGoal(report.goal);setContextMode(report.contextMode);setQuestionCount(report.questionCount);setRecoveryFields(recoveryFieldsFromInput(report.recovery));setFailed({input:report,failure:report.failure});setRecoveryOpen(true);setRecoveryError('');setRecorded(false);setError('');window.requestAnimationFrame(()=>document.getElementById('planet-recovery-title')?.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));}
  async function recordFailure(){if(operation.current||busy||!failed)return;let recovery;try{recovery=recoveryFromFields(recoveryFields);}catch(e){setRecoveryError(planetError(e));return;}const input={...failed.input,recovery},fingerprint=JSON.stringify({input,failure:failed.failure});if(reportRequest.current.fingerprint!==fingerprint)reportRequest.current={fingerprint,id:crypto.randomUUID()};operation.current=true;setRecording(true);setRecoveryError('');const a=new AbortController();reportAbort.current=a;try{const report=await planetAPI.reportGeneration(input,failed.failure,reportRequest.current.id,a.signal);if(a.signal.aborted)return;setReports(previous=>[report,...previous.filter(item=>item.id!==report.id)]);setRecorded(true);}catch(e){if(!a.signal.aborted){setRecorded(false);setRecoveryError('尚未确认记录成功，填写内容已保留。'+planetError(e));}}finally{if(reportAbort.current===a){reportAbort.current=null;operation.current=false;setRecording(false);}}}
  async function generate(){if(operation.current||busy||!subject.trim())return;if(selection==='byok'&&(!access.apiKey||!access.model)){setRecoveryError('请先补全当前模型与 API Key。');return;}const context:PlanetReportContext={subject:subject.trim(),level:level.trim(),goal:goal.trim(),contextMode,questionCount};let recovery;try{recovery=recoveryOpen?recoveryFromFields(recoveryFields):undefined;}catch(e){setRecoveryError(planetError(e));return;}operation.current=true;setBusy(true);setGenerating(true);setProgress(undefined);setError('');setRecoveryError('');setRecorded(false);const a=new AbortController();abort.current=a;try{
    const [providerId,model]=selection.split('\n');
    const creationInput={...context,...(recovery?{recovery}:{}),generateArtwork:true,...(selection==='byok'?{model:access.model,credentials:{providerId:access.providerId,apiKey:access.apiKey,baseUrl:access.baseUrl}}:selection?{providerId,model}:{})};const fingerprint=JSON.stringify(creationInput);if(creationFingerprint.current!==fingerprint){creationFingerprint.current=fingerprint;creationRequest.current=crypto.randomUUID();}await startCreation(creationInput,creationRequest.current);
    if(mounted.current){setFailed(null);navigate('/planets');}
  }catch(e){if(!a.signal.aborted){setFailed({input:{...context,...(recovery?{recovery}:{})},failure:planetFailure(e)});setRecoveryOpen(true);setError('');window.requestAnimationFrame(()=>document.getElementById('planet-recovery-title')?.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));}}finally{if(abort.current===a){setBusy(false);setGenerating(false);abort.current=null;operation.current=false;}}}
  async function confirm(){if(!draft||busy)return;setBusy(true);setConfirming(true);setError('');try{const p=await planetAPI.confirm(draft,confirmation.current);await Promise.all([loadCourses(),loadTasks()]);navigate('/planets/'+encodeURIComponent(p.id));}catch(e){setError(planetError(e));}finally{setBusy(false);setConfirming(false);}}
  return <div className="planet-page"><header className="planet-heading"><ModuleTitle kind="voyage">{draft?'远航 · 准备一颗学习星球':'把见闻带回来'}</ModuleTitle><div className="planet-actions"><button onClick={openStory} disabled={busy}>回看序章</button><Link to="/planets">星图</Link></div></header>
    {error&&<p role="alert" className="planet-error">{error}</p>}
    {!draft?<><div className="planet-create-layout"><form className="planet-panel planet-create-form" onSubmit={e=>{e.preventDefault();void generate();}}><label>想探索的主题<input id="planet-generator-subject" autoComplete="off" autoFocus value={subject} maxLength={80} onChange={e=>setSubject(e.target.value)} placeholder="例如：天文学、英语、奶龙学" disabled={busy||recording} required/></label><div className="planet-subjects">{['天文学','英语','奶龙学','中国古代史'].map(s=><button type="button" key={s} disabled={busy||recording} onClick={()=>setSubject(s)}>{s}</button>)}</div><div className="planet-generation-options"><label>探索语境<SelectFrame><select value={contextMode} onChange={e=>setContextMode(e.target.value as typeof contextMode)} disabled={busy||recording}><option value="auto">自动识别</option><option value="general">学科与科普</option><option value="internet_culture">网络文化与流行语</option></select></SelectFrame></label><label>练习数量<SelectFrame><select value={questionCount} onChange={e=>setQuestionCount(Number(e.target.value) as 6|12|18)} disabled={busy||recording}><option value={6}>6 题 · 轻量探索</option><option value={12}>12 题 · 完整探索</option><option value={18}>18 题 · 深入探索</option></select></SelectFrame></label></div><label>目前基础<SelectFrame><select value={level} onChange={e=>setLevel(e.target.value)} disabled={busy||recording}>{!['初学者','有一些基础','希望深入学习'].includes(level)&&<option value={level}>{level}</option>}<option>初学者</option><option>有一些基础</option><option>希望深入学习</option></select></SelectFrame></label><label>这次想学到什么<input value={goal} onChange={e=>setGoal(e.target.value)} placeholder="可选，例如：了解它在网络上的用法与语境" maxLength={300} disabled={busy||recording}/></label><label>生成模型<SelectFrame><select id="planet-generator-model" value={selection} onChange={e=>setSelection(e.target.value)} disabled={busy||recording}><option value="">平台默认模型</option>{providers.flatMap(p=>p.chatModels.map(m=><option key={p.id+m} value={p.id+'\n'+m}>{p.name} · {m}</option>))}<option value="byok">使用我的 API Key</option></select></SelectFrame></label>
    {selection==='byok'&&<ModelAccessPanel variant="configuration" scopeKey={user?.id||'guest'} title="连接生成模型"/>}
    <div className="planet-actions"><button className="planet-primary" disabled={busy||recording||!subject.trim()||(selection==='byok'&&(!access.apiKey||!access.model))}>{busy?'正在生成学习星球…':'生成学习星球'} <NavigationArrow/></button>{busy&&<button type="button" onClick={()=>{abort.current?.abort();setBusy(false);setGenerating(false);setError('已停止等待，输入内容已保留。');}}>停止等待</button>}</div><p className="planet-fine">主题将用于联网检索，并与目标一起发送给所选模型。</p></form><aside className={generating?"planet-generation-side":"planet-intro-art"}>{generating?<PlanetWork kind="planet" progress={progress} detailed/>:<><img src={appPath('/stellar/scene_arrival.webp')} alt="星芽准备探索一颗新的知识星球"/><h2>好奇由你定义，航程由此展开</h2><p>检索资料，理解语境，动手探索</p></>}</aside></div>{recoveryOpen&&<PlanetRecovery input={failed?.input||{subject,level,goal,contextMode,questionCount}} failure={failed?.failure} fields={recoveryFields} onChange={updateRecovery} onRetry={()=>void generate()} onRecord={()=>void recordFailure()} busy={busy} recording={recording} error={recoveryError} recorded={recorded}/>}<PendingPlanets reports={reports} busy={busy||recording} error={reportsError} onRestore={restoreReport} onReload={()=>setReportsReload(value=>value+1)}/></>:<><section className="planet-panel planet-preview-hero"><PlanetArtwork draft={draft.draft} size={180}/><div><span className="planet-step">{draft.draft.subject} · {draft.draft.level}</span><h2>{draft.draft.title}</h2><p>{draft.draft.story}</p><span className="planet-fine">AI 生成 · 尚未人工审核</span>{!!draft.warnings?.length&&<aside className="planet-generation-warnings" role="status">{draft.warnings.map((warning,index)=><p key={warning.code+index}>{generationFailureText(warning)}</p>)}</aside>}<PlanetRegenerate kind="artwork" busy={busy} setBusy={setBusy} setError={setError} onRegenerate={async(instruction,requestId,signal,onProgress)=>{setDraft(await planetAPI.regeneratePreview(draft,'artwork',instruction,requestId,undefined,signal,onProgress));confirmation.current=crypto.randomUUID();}}/></div></section><PlanetResearch draft={draft.draft}/><PlanetGraphPreview draft={draft.draft}/><ol className="planet-region-grid">{draft.draft.regions.map((r,i)=><li className="planet-panel" key={r.id}><span className="planet-step">区域 {i+1}</span><h3>{r.title}</h3><p>{r.description}</p><ul>{r.objectives.map(o=><li key={o}>{o}</li>)}</ul><span>{r.estimatedMinutes} 分钟 · {r.questions.length} 个探索练习</span><details className="planet-preview-questions"><summary>查看练习</summary>{r.questions.map(q=><div key={q.id}><h4>{q.similarTo&&<span className="planet-question-kind">同类练习</span>} {q.prompt}</h4><PlanetQuestionMaterials question={q} draft={draft.draft}/><QuestionSources draft={draft.draft} ids={q.sourceIds} research={q.practiceResearch}/><PlanetSimilar busy={busy} limitReached={r.questions.length>28} setBusy={setBusy} setError={setError} onGenerate={async(instruction,requestId,signal,onProgress)=>{setDraft(await planetAPI.regeneratePreview(draft,'similar',instruction,requestId,q.id,signal,onProgress));confirmation.current=crypto.randomUUID();}}/><PlanetRegenerate kind="question" busy={busy} setBusy={setBusy} setError={setError} onRegenerate={async(instruction,requestId,signal,onProgress)=>{setDraft(await planetAPI.regeneratePreview(draft,'question',instruction,requestId,q.id,signal,onProgress));confirmation.current=crypto.randomUUID();}}/></div>)}</details></li>)}</ol><div className="planet-actions"><button className="planet-primary" disabled={busy} onClick={()=>void confirm()}>{confirming?'正在保存星球…':'确认星球，开始探索'} <NavigationArrow/></button><button disabled={busy} onClick={()=>setDraft(null)}>调整主题与目标</button></div></>}
  </div>;
}

export function PlanetHub(){
 const {loadCourses,isGuest}=useAppStore(),navigate=useNavigate(),[hubQuery]=useSearchParams();const teachingEntry=hubQuery.get('stage')==='teach';const {byCourse,error,loading,refresh}=useCoursePlanets();const planets=Object.values(byCourse);
 async function sample(){if(isGuest){seedGuestSample();await loadCourses();}navigate('/voyage/sample');}
 return <div className="planet-page"><CreatingPlanets/><header className="planet-heading"><ModuleTitle kind="voyage">{teachingEntry?'选一个主题，讲给星芽听':'远航 · 你的学习星球'}</ModuleTitle><Link className="planet-primary" to="/start">生成学习星球 <NavigationArrow/></Link></header>{error&&<p role="alert" className="planet-error">{error} <button onClick={refresh}>重新读取</button></p>}{loading?<p role="status">正在读取星图…</p>:<div className="planet-region-grid">{planets.map(p=><Link className="planet-panel planet-card" to={'/planets/'+encodeURIComponent(p.id)+(teachingEntry?'?stage=teach':'')} key={p.id}><PlanetArtwork draft={p.draft} size={140}/><h2>{p.draft.title}</h2><p>{p.draft.subject}</p><span>已探索 {p.progress.completedRegionIds.length} / {p.draft.regions.length} 个区域</span><NavigationArrow/></Link>)}</div>}{!loading&&!error&&!planets.length&&<section className="planet-empty"><img src={appPath('/stellar/scene_intro_plan.webp')} alt="还没有学习星球"/><div><h2>从一个感兴趣的主题出发</h2><p>输入想探索的主题，开启一颗学习星球。</p><Link className="planet-primary" to="/start">选择主题，生成学习星球 <NavigationArrow/></Link></div></section>}<div className="planet-actions"><Link to="/greenhouse">全部课程资料</Link><button onClick={()=>void sample()}>体验二叉树示例</button><Link to="/start">选择新的学习主题</Link></div></div>;
}

export function PlanetExplore(){
 const {id=''}=useParams(),{loadTasks}=useAppStore(),[query]=useSearchParams();
 useEffect(()=>{setNotebookPlanet(id);return()=>setNotebookPlanet(undefined);},[id]);
 const requestedStage:PlanetLearningStage=query.get('stage')==='teach'?'teach':'learn';
 const [learningVisits,setLearningVisits]=useState<Record<string,number>>({});
 const [planet,setPlanet]=useState<PlanetRecord|null>(null),[error,setError]=useState(''),[notice,setNotice]=useState(''),[region,setRegion]=useState(0),[question,setQuestion]=useState(0),[busy,setBusy]=useState(false),[retry,setRetry]=useState(0),[,setPractice]=useState<PracticeRecord|null>(null);
 useEffect(()=>{let alive=true;setPlanet(null);setStage(requestedStage);setError('');void planetAPI.get(id).then(p=>{if(alive){setPlanet(p);setRegion(Math.max(0,p.draft.regions.findIndex(r=>!p.progress.completedRegionIds.includes(r.id))));setQuestion(0);setPractice(null);}}).catch(e=>{if(alive)setError(planetError(e));});return()=>{alive=false;};},[id,retry,requestedStage]);
 useEffect(()=>{let alive=true;const refresh=()=>void planetAPI.get(id).then(value=>{if(alive)setPlanet(value);}).catch(()=>undefined);window.addEventListener('focus',refresh);return()=>{alive=false;window.removeEventListener('focus',refresh);};},[id]);
 const [stage,setStage]=useState<PlanetLearningStage>(requestedStage);
 function selectStage(next:PlanetLearningStage){setStage(next);if(next==='learn'&&planet?.draft.regions[region])setLearningVisits(visits=>({...visits,[planet.draft.regions[region].id]:(visits[planet.draft.regions[region].id]||0)+1}));}
 const r=planet?.draft.regions[region],q=r?.questions[question];
 function switchRegion(index:number){setStage('learn');setRegion(index);setQuestion(0);setPractice(null);setNotice('');}
 function switchQuestion(index:number){setQuestion(index);setPractice(null);setNotice('');}
 function nextQuestion(){
  if(!planet||!r)return;
  if(question+1<r.questions.length){switchQuestion(question+1);return;}
  const missing=r.questions.findIndex(item=>{const a=planet.progress.answers[item.id];return !item.similarTo&&!(a?.correct||((item.kind==='short_answer')&&a?.reviewed));});
  if(missing>=0){switchQuestion(missing);setNotice('继续完成本区域的练习。');return;}
  if(region+1<planet.draft.regions.length)switchRegion(region+1);
  else setNotice('本次探索已记录。可以回看各区域，或保存下一次的学习目标。');
 }
 async function save(){
  if(!planet||!r||busy)return;setBusy(true);setError('');
  try{
    await taskAPI.create({title:`继续探索：${r.title}`,description:r.objectives.join('\n'),courseId:planet.courseId,type:'DEEP_EXPLORATION',estimatedMinutes:r.estimatedMinutes,rewards:{energy:0,crystals:0,exp:0}});await loadTasks();setNotice('已加入学习任务。');
  }catch(e){setError(planetError(e));}finally{setBusy(false);}
 }
 return <div className="planet-page">
  {error&&<p role="alert" className="planet-error">{error} {!planet&&<button onClick={()=>setRetry(v=>v+1)}>重新读取</button>}</p>}
  {notice&&<p role="status" className="planet-notice">{notice}</p>}
  {!planet||!r||!q?!error&&<p role="status">正在进入星球…</p>:<>
   <header className="planet-heading"><ModuleTitle kind="voyage">{planet.draft.title}</ModuleTitle><Link to="/planets">返回星图 <NavigationArrow direction="left"/></Link></header>
   <StudyTimerPanel courseId={planet.courseId}/><PlanetNotebook key={planet.id} planetId={planet.id}/><div className="planet-actions"><Link to={`/agent?courseId=${encodeURIComponent(planet.courseId)}`}>制定本星球学习计划</Link><Link to={`/agent?courseId=${encodeURIComponent(planet.courseId)}&mode=review`}>复盘本星球</Link></div><PlanetLearningPath stage={stage} disabled={busy} onSelect={selectStage}/>
   <div className="planet-stage" hidden={stage!=='learn'}><section className="planet-panel planet-preview-hero"><PlanetArtwork draft={planet.draft} size={130}/><div><p>{planet.draft.story}</p><strong>已探索 {planet.progress.completedRegionIds.length} / {planet.draft.regions.length} 个区域</strong><p className="planet-fine">AI 生成练习 · 参考答案尚未人工审核</p><PlanetRegenerate kind="artwork" busy={busy} setBusy={setBusy} setError={setError} onRegenerate={async(instruction,requestId,signal,onProgress)=>{setPlanet(await planetAPI.regenerate(planet.id,'artwork',instruction,requestId,undefined,signal,onProgress));}}/></div></section>
   <PlanetResearch draft={planet.draft}/><CourseGraphView courseId={planet.courseId} active={stage==='learn'}/></div>
   <nav className="planet-region-nav" aria-label="知识区域">{planet.draft.regions.map((item,i)=><button disabled={busy||item.prerequisiteIds.some(key=>!planet.progress.completedRegionIds.includes(key))} aria-current={region===i?'step':undefined} onClick={()=>switchRegion(i)} key={item.id}>{i+1}. {item.title}{planet.progress.completedRegionIds.includes(item.id)?' · 已探索':item.prerequisiteIds.some(key=>!planet.progress.completedRegionIds.includes(key))?' · 待解锁':''}</button>)}</nav>
   <div className="planet-stage" hidden={stage!=='learn'}><article className="planet-panel"><ModuleTitle as="h2" kind="ai" className="learning-section-title">{r.title}</ModuleTitle><p>{r.description}</p><div className="planet-lesson">{r.lesson}</div><ul>{r.objectives.map(o=><li key={o}>{o}</li>)}</ul><div className="planet-actions"><button disabled={busy} onClick={()=>void save()}>加入下次任务</button><Link to={`/greenhouse/${planet.courseId}`}>课程资料</Link></div>{r.questions.some(item=>item.practiceResearch)&&<details className="planet-fragment-sources"><summary>同类练习资料</summary>{r.questions.filter(item=>item.practiceResearch).map(item=><div key={item.id}><h4>{item.prompt}</h4><QuestionSources draft={planet.draft} ids={item.sourceIds} research={item.practiceResearch}/></div>)}</details>}<div className="planet-actions"><button className="planet-primary" disabled={busy} onClick={()=>setStage('practice')}>开始本区练习 <NavigationArrow/></button><button disabled={busy} onClick={()=>selectStage('teach')}>下一站：教星芽 <NavigationArrow/></button></div></article></div><div className="planet-stage planet-practice-stage" hidden={stage!=='practice'}>
   <PlanetPractice key={planet.id+':'+r.id+':'+q.id} planet={planet} regionIndex={region} questionIndex={question} busy={busy} setBusy={setBusy} setError={setError} onPlanet={value=>{setPlanet(value);setPractice(null);}} onNext={nextQuestion} onQuestion={switchQuestion} onResponse={setPractice}/>{planet.progress.completedRegionIds.includes(r.id)&&<aside className="teaching-invitation"><TitleMascot kind="ai"/><div><strong>这一站，轮到你当老师</strong><p>把刚才的理解讲给星芽听。</p></div><button className="planet-primary" disabled={busy} onClick={()=>selectStage('teach')}>教星芽 <NavigationArrow/></button></aside>}</div><div className="planet-stage" hidden={stage!=='teach'}><PlanetTeaching key={planet.id+':'+r.id} planet={planet} regionIndex={region} learningVisit={learningVisits[r.id]||0}/></div>
  </>}
 </div>;
}
