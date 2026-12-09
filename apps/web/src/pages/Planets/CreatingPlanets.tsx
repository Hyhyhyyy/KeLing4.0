import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {listCreations,retryCreation,canRetryCreation,type Creation} from '../../services/planetCreations';
import {useAppStore} from '../../store/useAppStore';
import {PlanetWork} from './PlanetWork';
export function CreatingPlanets(){
 const {user,isGuest,loadCourses}=useAppStore();const [items,setItems]=useState<Creation[]>([]),[error,setError]=useState('');
 useEffect(()=>{let alive=true,running=false;setItems([]);const completed=new Set<string>();const refresh=async()=>{if(running)return;running=true;try{const values=await listCreations();if(!alive)return;setItems(values);setError('');if(values.some(v=>v.status==='SUCCEEDED'&&!completed.has(v.id))){values.filter(v=>v.status==='SUCCEEDED').forEach(v=>completed.add(v.id));await loadCourses();window.dispatchEvent(new Event('keling:learning-changed'));window.dispatchEvent(new Event('focus'));}}catch{if(alive)setError('创建任务暂未同步，请稍后重试；后台任务不会因此取消。');}finally{running=false;}};void refresh();const timer=setInterval(()=>void refresh(),3000);window.addEventListener('keling:creations-changed',refresh);return()=>{alive=false;clearInterval(timer);window.removeEventListener('keling:creations-changed',refresh);};},[user?.id,isGuest,loadCourses]);
 const visible=items.filter(i=>i.status!=='SUCCEEDED');
 return <section aria-label="正在创建的星球">{error&&<p role="status">{error}</p>}{visible.map(item=><article className="planet-panel" key={item.id} aria-label={item.subject+' · 星球创建中'}><h3>{item.subject}</h3><strong>{item.status==='FAILED'?'星球创建失败':item.status==='UNCONFIRMED'?'生成提交尚未确认':'星球创建中'}</strong><p>创建完成前暂不可进入。可以离开页面，后台会继续生成。</p>{item.progress&&<PlanetWork kind="planet" progress={item.progress}/>}<p>{typeof item.error==='string'?item.error:item.error?.message}</p>{item.status==='UNCONFIRMED'&&<button onClick={()=>void retryCreation(item.id).catch(()=>undefined)}>重试提交</button>}{item.status==='FAILED'&&canRetryCreation(item.id)&&!isGuest&&<button onClick={()=>void retryCreation(item.id).catch(()=>undefined)}>重新生成</button>}{item.status==='FAILED'&&<Link to={'/start?subject='+encodeURIComponent(item.subject)}>调整并重新生成</Link>}</article>)}</section>;
}
