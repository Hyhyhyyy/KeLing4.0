import {useEffect,useRef,useState} from 'react';
import {createArcadeState,stepArcade, type ArcadeInput} from '@keling/shared';
import {appPath} from '../services/appPath';
import api from '../services/api';
import {isGuestSession} from '../services/guestSession';
import {claimGuestArcade} from '../services/guestArcade';
import {useAppStore} from '../store/useAppStore';
type Run={runId:string;seed:number;maxTicks:number};
export default function XuanRunner({active,onExit}:{active:boolean;onExit:()=>void}){
 const [state,setState]=useState(()=>createArcadeState('runner',1)),[paused,setPaused]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[reward,setReward]=useState('');
 const field=useRef<HTMLDivElement>(null);
 const current=useRef(state),run=useRef<Run|null>(null),inputs=useRef<ArcadeInput[]>([]),jump=useRef(false),generation=useRef(0),startRequest=useRef('');
 useEffect(()=>{if(!active)setPaused(true);},[active]);
 useEffect(()=>()=>{generation.current++;},[]);
 useEffect(()=>{if(active&&!paused)field.current?.focus();},[active,paused]);
 useEffect(()=>{const stop=()=>{if(document.hidden)setPaused(true);};document.addEventListener('visibilitychange',stop);return()=>document.removeEventListener('visibilitychange',stop);},[]);
 async function start(){startRequest.current||=crypto.randomUUID();const epoch=++generation.current;setBusy(true);setError('');setReward('');try{const result=isGuestSession()?{runId:crypto.randomUUID(),seed:crypto.getRandomValues(new Uint32Array(1))[0],maxTicks:18000}:(await api.post<Run>('/arcade/runs',{kind:'runner',clientRequestId:startRequest.current})).data;if(epoch!==generation.current)return;run.current=result;startRequest.current='';inputs.current=[];jump.current=false;current.current=createArcadeState('runner',result.seed);setState({...current.current});setPaused(false);}catch{if(epoch===generation.current)setError('跑道暂时未能打开，请重试。');}finally{if(epoch===generation.current)setBusy(false);}}
 async function settle(){
  const target=run.current;if(!target)return;const epoch=generation.current;setBusy(true);setError('');
  try{
   if(isGuestSession()){const amount=claimGuestArcade(target.runId,target.seed,current.current.tick,inputs.current);if(epoch!==generation.current)return;setReward(`本局获得 ${amount} 钻石（结晶），仅保留在本次游客试用。`);await useAppStore.getState().loadUser();}
   else{const {data}=await api.post<{crystalsGranted:number;balance:number}>(`/arcade/runs/${target.runId}/finish`,{ticks:current.current.tick,inputs:inputs.current});if(epoch!==generation.current)return;setReward(`本局获得 ${data.crystalsGranted} 钻石（结晶）`);await useAppStore.getState().loadUser();}
  }catch{if(epoch===generation.current)setError('本局已结束，奖励尚未确认，可重试领取。');}finally{if(epoch===generation.current)setBusy(false);}
 }

 useEffect(()=>{if(!active||paused||state.over||!run.current)return;let frame=0,last=performance.now(),acc=0;function animate(now:number){acc+=Math.min(now-last,100);last=now;while(acc>=1000/60&&!current.current.over){if(inputs.current.length>=1800)jump.current=false;const actions:('jump')[]=jump.current?['jump']:[];if(jump.current)inputs.current.push({tick:current.current.tick,action:'jump'});jump.current=false;stepArcade(current.current,actions);acc-=1000/60;}setState({...current.current});if(current.current.over){setPaused(true);void settle();}else frame=requestAnimationFrame(animate);}frame=requestAnimationFrame(animate);return()=>cancelAnimationFrame(frame);},[active,paused,state.over]);
 return <section className="xuan-runner"><p>点击跑道或按空格、↑ 跳过地刺；低空陨石可贴地通过。每越过 5 个障碍得 1 钻石（结晶），每局最多 3、每日最多 10。收起会暂停，后台生成继续。</p><div ref={field} className="runner-field" role="button" tabIndex={0} aria-label="跑道，点击或按空格跳跃" onPointerDown={()=>{if(!paused)jump.current=true;}} onKeyDown={e=>{if([' ','ArrowUp'].includes(e.key)){e.preventDefault();if(!paused&&!e.repeat)jump.current=true;}}} style={{position:'relative',overflow:'hidden',background:'#102b42',borderRadius:14,touchAction:'manipulation'}}><div style={{position:'absolute',top:'83.333%',width:'100%',borderTop:'3px solid #7fe0c4'}}/>{state.runner&&<><img src={appPath('/stellar/xuan_orb.webp')} alt="星芽" draggable={false} style={{position:'absolute',left:'calc(12.5% * var(--runner-scale, 1))',top:`${state.runner.y/360*100}%`,width:'calc(3.333% * var(--runner-scale, 1))',height:'8.889%'}}/>{state.runner.obstacles.map(o=><img key={o.id} src={appPath(`/stellar/runner_${o.type}.webp`)} alt={o.type==='meteor'?'陨石':'地刺'} draggable={false} style={{position:'absolute',left:`calc(${o.x/960*100}% * var(--runner-scale, 1))`,top:`${o.y/360*100}%`,width:`calc(${o.width/960*100}% * var(--runner-scale, 1))`,height:`${o.height/360*100}%`}}/>)}</>}<p role="status" style={{position:'absolute',top:8,left:12,color:'#fff'}}>得分 {state.score}{paused?' · 已暂停':''}{state.over?' · 本局结束':''}</p></div><div className="planet-actions">{!run.current||state.over?<button disabled={busy} onClick={()=>void start()}>{run.current?'再跑一局':'开始跑酷'}</button>:<button onClick={()=>setPaused(v=>!v)}>{paused?'继续':'暂停'}</button>}<button onClick={()=>{setPaused(true);onExit();}}>退出</button>{state.over&&error&&<button disabled={busy} onClick={()=>void settle()}>重试领取</button>}</div>{error&&<p role="alert">{error}</p>}{reward&&<p role="status">{reward}</p>}</section>;
}
