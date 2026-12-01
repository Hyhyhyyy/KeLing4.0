import type { PlanetWorkActivity, PlanetWorkKind, PlanetWorkProgress, PlanetWorkStepId } from '@keling/shared';
import { useEffect, useRef, useState } from 'react';
import { appPath } from '../../services/appPath';
import { useAppStore } from '../../store/useAppStore';
import { readExpeditionLocal } from '../../services/expeditionStorage';
import { subscribeExpedition } from '../../services/expedition';
import './PlanetWork.css';

const titles:Record<PlanetWorkKind,string>={planet:'正在生成学习星球',artwork:'正在重新绘制星球',question:'正在重新生成这道练习',similar:'正在检索并生成同类练习'};
const labels:Record<PlanetWorkStepId,string>={research:'检索资料',compose:'组织学习内容',review:'检查内容与结构',visual_prepare:'准备形象资料',artwork:'绘制星球形象',finalize:'保存生成内容'};
const activities:Record<PlanetWorkActivity,string>={searching:'联网检索中',drafting:'正在组织内容',validating:'正在检查结构',reviewing:'正在核对内容',repairing:'正在修订并复核',visual_search:'正在检索形象',visual_design:'正在设计形象',visual_reference:'正在参考原图',rendering:'正在绘制',packaging:'正在保存',reusing_evidence:'沿用本次资料',ready:'准备就绪',unavailable:'暂未完成'};
const stateLabels={pending:'待开始',running:'进行中',completed:'已完成',failed:'未完成',skipped:'已跳过'};
const stories=['星海很远，先把眼前的问题问清楚。','把问题带上船，也把资料的来处留下。','像连接航路一样，试着找到概念之间的联系。','翾在舱内陪你，下一站由你决定。'];

const workDetails:Record<PlanetWorkStepId,string>={research:'查找主题相关资料，整理来源与语境。',compose:'组织区域讲义、知识点关系和探索练习。',review:'检查内容结构、引用与疑点；需要时修订后再核对。',visual_prepare:'整理主题的形象线索，准备绘图所需的参考。',artwork:'根据本次主题与形象资料绘制星球。',finalize:'整理本次生成结果，准备预览；确认保存后才加入课程。'};

export function PlanetWork({kind,progress,detailed=false}:{kind:PlanetWorkKind;progress?:PlanetWorkProgress;detailed?:boolean}) {
  const panel=useRef<HTMLElement>(null);
  const lastChange=useRef(0),[quietSeconds,setQuietSeconds]=useState(0);
  useEffect(()=>{lastChange.current=performance.now();},[progress?.revision]);
  useEffect(()=>{if(!detailed)return;const timer=window.setInterval(()=>setQuietSeconds(Math.floor((performance.now()-lastChange.current)/1000)),1000);return()=>clearInterval(timer);},[detailed]);
  useEffect(()=>{panel.current?.scrollIntoView({block:'nearest',behavior:'instant'});},[]);
  const {user,isGuest}=useAppStore();
  const [reducedMotion,setReducedMotion]=useState(false);
  const [systemReducedMotion,setSystemReducedMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [storyIndex,setStoryIndex]=useState(0);
  useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setSystemReducedMotion(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
  const userId=user?.id;
  useEffect(()=>{if(!userId)return;let alive=true;const scope={kind:isGuest?'guest' as const:'account' as const,id:userId};const read=()=>void readExpeditionLocal(scope).then(value=>{if(alive)setReducedMotion(value.preferences?.reducedMotion===true);}).catch(()=>undefined);read();const unsubscribe=subscribeExpedition(key=>{if(key===`${scope.kind}:${scope.id}`)read();});return()=>{alive=false;unsubscribe();};},[userId,isGuest]);
  const steps=progress?.kind===kind?progress.steps:undefined;
  const completed=steps?.filter(step=>step.state==='completed').length||0;
  const failed=steps?.some(step=>step.state==='failed')||false;
  const finished=!!steps?.every(step=>step.state==='completed'||step.state==='skipped');
  const active=!failed&&!finished,motionReduced=reducedMotion||systemReducedMotion;
  useEffect(()=>{if(!active||motionReduced)return;const timer=window.setInterval(()=>setStoryIndex(index=>(index+1)%stories.length),5000);return()=>window.clearInterval(timer);},[active,motionReduced]);
  const running=steps?.filter(step=>step.state==='running')||[];
  const status=running.length?running.map(step=>step.activity?activities[step.activity]:labels[step.id]).join(' · '):failed?'本次生成尚未完成':steps?.every(step=>step.state==='completed'||step.state==='skipped')?'本次生成准备已结束':'正在连接生成服务';
  return <section ref={panel} className={`planet-work${detailed?' planet-work-detailed':''}`} data-active={active} data-motion={motionReduced?'reduce':undefined} aria-label={titles[kind]}>
    <div className="planet-work-heading"><div className="planet-work-orbit" aria-hidden="true"><span/><img src={appPath('/stellar/mascot_welcome.webp')} alt=""/></div><div><span className="planet-work-eyebrow">翾的准备台</span><h3>{titles[kind]}</h3><p role="status" aria-live="polite">{running.length?running.map(step=><span key={step.id}>{step.activity?activities[step.activity]:labels[step.id]}</span>):status}</p></div></div>
    <div className="planet-work-meter" role="progressbar" aria-label="已完成环节" aria-valuemin={steps?0:undefined} aria-valuemax={steps?.length} aria-valuenow={steps?completed:undefined} aria-valuetext={steps?`已完成 ${completed} / ${steps.length} 个环节`:'等待生成进度'}>
      {steps?steps.map(step=><span key={step.id} data-state={step.state}/>):<span className="planet-work-indeterminate"/>}
    </div>
    {steps&&<><p className="planet-work-count">已完成 {completed} / {steps.length} 个环节</p><ol className="planet-work-steps">{steps.map(step=><li key={step.id} data-state={step.state}><span aria-hidden="true"/><strong>{detailed&&step.id==='finalize'?'整理生成结果':labels[step.id]}</strong><small>{stateLabels[step.state]}</small>{detailed&&<div className="planet-work-detail"><p>{workDetails[step.id]}</p>{step.state==='running'&&step.activity&&<p className="planet-work-activity">当前：{activities[step.activity]}</p>}{step.state==='failed'&&<p>此环节未完成，请查看页面中的错误说明与重试选项。</p>}{step.state==='skipped'&&<p>本次未执行此环节，不计入已完成数量。</p>}</div>}</li>)}</ol></>}
    {detailed&&<div className="planet-work-update">{progress?.updatedAt&&<p>进度记录更新时间：<time dateTime={progress.updatedAt}>{new Date(progress.updatedAt).toLocaleTimeString('zh-CN',{hour12:false})}</time></p>}{!steps&&<p>正在请求生成服务，等待返回具体环节；尚无可展示的生成内容。</p>}{active&&quietSeconds>=45&&<p role="status">此页面已约 {quietSeconds} 秒未收到新的阶段进度；这不代表后台停止。你可以继续等待，或停止本次等待后重试。</p>}<p>仅显示服务端已报告的环节状态；环节数量不等于耗时百分比。</p></div>}
    <div className="planet-work-story" aria-hidden="true"><span>{stories[storyIndex]}</span></div>
  </section>;
}
