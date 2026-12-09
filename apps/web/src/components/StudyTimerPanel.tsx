import {Link} from 'react-router-dom';
import {useCoursePlanets} from '../services/useCoursePlanets';
import { Play,Pause,Square,RefreshCw } from 'lucide-react';
import { studyTimer } from '../services/learningProgress';
import { useStudyTimer } from '../services/useLearningProgress';
import { TitleMascot } from './ModuleTitle';
import './StudyTimerPanel.css';
export function StudyTimerPanel({courseId,taskId}:{courseId?:string;taskId?:string}){
 const planets=useCoursePlanets();
 const {session,elapsedMs,busy,error,loaded}=useStudyTimer(),active=session&&session.status!=='STOPPED',own=active&&session.courseId===courseId;
 const seconds=Math.floor(elapsedMs/1000),time=`${Math.floor(seconds/3600).toString().padStart(2,'0')}:${Math.floor(seconds/60)%60<10?'0':''}${Math.floor(seconds/60)%60}:${(seconds%60).toString().padStart(2,'0')}`;
 const run=(action:()=>Promise<unknown>)=>void action().catch(()=>undefined);
 if(active&&!own)return <section className="study-timer-panel"><p>正在为 {session.courseName} 计时，请返回对应星球操作。</p>{planets.byCourse[session.courseId]?<Link to={'/planets/'+encodeURIComponent(planets.byCourse[session.courseId].id)}>返回计时星球</Link>:!planets.loading&&!planets.error&&<button disabled={busy} onClick={()=>run(()=>studyTimer.action('stop'))}>结束旧版未关联星球的计时</button>}</section>;
 return <section className="study-timer-panel" aria-label="学习计时器" data-status={session?.status||'IDLE'}><div className="study-timer-intro"><TitleMascot kind={active?'ai':'tasks'}/><div><strong className="study-recorder-title">学习计时器</strong>{active&&<strong className="study-timer-state">{session.courseName} · {session.status==='RUNNING'?'学习中':'已暂停'}</strong>}<p>学习计时：点击开启后才记录时长，线下自学也可使用。</p>{!active&&session?.status==='STOPPED'&&<span role="status">已记录 {Math.floor(session.elapsedMs/60000)} 分 {Math.floor(session.elapsedMs/1000)%60} 秒</span>}</div></div>{active&&<div className="study-timer-clock"><TitleMascot kind="tasks"/><output aria-label="本次学习时长">{time}</output></div>}<div className="study-timer-actions">{active?<><button disabled={busy} onClick={()=>run(()=>studyTimer.action(session.status==='RUNNING'?'pause':'resume'))}>{session.status==='RUNNING'?<Pause size={18}/>:<Play size={18}/>} {session.status==='RUNNING'?'暂停计时':'继续计时'}</button><button disabled={busy} className="study-timer-primary" onClick={()=>run(()=>studyTimer.action('stop'))}><Square size={16}/>结束并保存</button>{courseId&&!own&&<small>当前正在为另一门课程计时</small>}</>:<button disabled={busy||!loaded||!courseId} className="study-timer-primary" onClick={()=>run(()=>studyTimer.start(courseId!,taskId))}><Play size={20}/>开始学习计时</button>}</div>{error&&<p className="study-timer-error" role="alert">{error}<button aria-label="重新读取计时状态" onClick={()=>void studyTimer.refresh()}><RefreshCw size={16}/></button></p>}</section>;
}
