import { useEffect,useMemo,useRef,useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import type { CourseMastery } from '@keling/shared';
import type { KnowledgeNode } from '../types';
import { knowledgeAPI } from '../services/api';
import { getCourseMastery,projectGraphMastery } from '../services/learningProgress';
import { appPath } from '../services/appPath';
import { ModuleTitle } from './ModuleTitle';
type Graph={nodes:KnowledgeNode[];layoutSaved:boolean;savedNodeIds:string[];mastery:CourseMastery};
/** Saved planets always read the editable course graph and current teaching evidence. */
export function CourseGraphView({courseId,active=true}:{courseId:string;active?:boolean}){
 const [retry,setRetry]=useState(0);
 return <CourseGraphInner key={courseId+':'+retry} courseId={courseId} active={active} onRetry={()=>setRetry(value=>value+1)}/>;
}
function CourseGraphInner({courseId,active,onRetry}:{courseId:string;active:boolean;onRetry:()=>void}){
 const navigate=useNavigate(),frame=useRef<HTMLIFrameElement>(null),[graph,setGraph]=useState<Graph|null>(null),[ready,setReady]=useState(false),[rendered,setRendered]=useState(false),[selected,setSelected]=useState(''),[error,setError]=useState('');
 const sessionId=useMemo(()=>courseId+':view:'+crypto.randomUUID(),[courseId]);
 useEffect(()=>{
  let alive=true,serial=0;
  const load=async()=>{const version=++serial;try{const [{data},mastery]=await Promise.all([knowledgeAPI.getNodes(courseId),getCourseMastery(courseId)]);const nodes=await projectGraphMastery(data.nodes,mastery);if(!alive||version!==serial)return;setGraph({nodes,layoutSaved:data.layoutSaved===true,savedNodeIds:data.savedNodeIds||[],mastery});setError('');}catch{if(alive&&version===serial)setError('当前星图未能读取，请重试。');}};
  const update=()=>{if(active&&document.visibilityState!=='hidden')void load();};
  update();window.addEventListener('focus',update);window.addEventListener('keling:learning-changed',update);const interval=setInterval(update,30000);
  return()=>{alive=false;window.removeEventListener('focus',update);window.removeEventListener('keling:learning-changed',update);clearInterval(interval);};
 },[courseId,active]);
 useEffect(()=>{const receive=(event:MessageEvent)=>{if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow)return;const data=event.data;if(!data||data.protocol!==1)return;if(data.type==='keling-graph:ready'){setReady(true);return;}if(data.sessionId!==sessionId||data.courseId!==courseId)return;if(data.type==='keling-graph:readyState'){setRendered(true);setError('');}if(data.type==='keling-graph:selected')setSelected(typeof data.nodeId==='string'?data.nodeId:'');if(data.type==='keling-graph:teachRequested'&&typeof data.nodeId==='string')navigate(`/greenhouse/${encodeURIComponent(courseId)}?teachNode=${encodeURIComponent(data.nodeId)}`);if(data.type==='keling-graph:error')setError('当前星图未能绘制，请重新载入。');};window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);},[courseId,sessionId,navigate]);
 useEffect(()=>{if(ready&&graph)frame.current?.contentWindow?.postMessage({protocol:1,type:'keling-graph:init',sessionId,courseId,readOnly:true,masteryMode:'teachback',nodes:graph.nodes,layoutSaved:graph.layoutSaved,savedNodeIds:graph.savedNodeIds,preserveLayout:true},window.location.origin);},[ready,graph,sessionId,courseId]);
 useEffect(()=>{if(rendered||!active)return;const timeout=setTimeout(()=>setError('星图加载超时，请重新载入。'),15000);return()=>clearTimeout(timeout);},[rendered,sessionId,active]);
 const node=graph?.nodes.find(item=>item.id===selected);
 return <section className="planet-panel planet-graph-preview"><ModuleTitle as="h2" kind="courses" className="learning-section-title">我的知识星图</ModuleTitle><div className="node-mastery-summary"><strong>已点亮 {graph?.mastery.mastered??'—'} / {graph?.mastery.total??'—'} 个知识点</strong><Link to={`/knowledge-graph/${encodeURIComponent(courseId)}`}>编辑星图</Link></div>{error?<p role="alert" className="planet-error">{error}<button onClick={onRetry}>重新载入</button></p>:!rendered&&<p role="status">正在读取当前星图…</p>}<iframe key={sessionId} ref={frame} src={appPath('/graph-editor/index.html')} title="当前课程知识星图" referrerPolicy="no-referrer"/>{node&&<article className="planet-graph-selected"><h3>{node.name} · {node.masteryLevel===1?'已点亮':'待教星芽'}</h3><p>{node.description}</p><Link to={`/greenhouse/${encodeURIComponent(courseId)}?teachNode=${encodeURIComponent(node.id)}`}>教星芽这一点</Link></article>}</section>;
}
