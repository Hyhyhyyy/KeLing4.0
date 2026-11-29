import { Play,Pause,Square,RefreshCw } from 'lucide-react';
import { studyTimer } from '../services/learningProgress';
import { useStudyTimer } from '../services/useLearningProgress';
import './StudyTimerPanel.css';
export function StudyTimerPanel({courseId,taskId}:{courseId?:string;taskId?:string}){
 const {session,elapsedMs,busy,error,loaded}=useStudyTimer(),active=session&&session.status!=='STOPPED',own=active&&session.courseId===courseId;
 const seconds=Math.floor(elapsedMs/1000),time=`${Math.floor(seconds/3600).toString().padStart(2,'0')}:${Math.floor(seconds/60)%60<10?'0':''}${Math.floor(seconds/60)%60}:${(seconds%60).toString().padStart(2,'0')}`;
 const run=(action:()=>Promise<unknown>)=>void action().catch(()=>undefined);
 return <section className="study-timer-panel" aria-label="学习计时"><div><strong>{active?`${session.courseName} · ${session.status==='RUNNING'?'学习中':'已暂停'}`:'学习航程'}</strong><p>点击开始后才计时，线下自学也可记录</p>{active&&<output aria-label="本次学习时长">{time}</output>}{!active&&session?.status==='STOPPED'&&<span role="status">已记录 {Math.floor(session.elapsedMs/60000)} 分 {Math.floor(session.elapsedMs/1000)%60} 秒</span>}</div><div className="study-timer-actions">{active?<><button disabled={busy} onClick={()=>run(()=>studyTimer.action(session.status==='RUNNING'?'pause':'resume'))}>{session.status==='RUNNING'?<Pause size={18}/>:<Play size={18}/>} {session.status==='RUNNING'?'暂停':'继续学习'}</button><button disabled={busy} className="study-timer-primary" onClick={()=>run(()=>studyTimer.action('stop'))}><Square size={16}/>停止并保存</button>{courseId&&!own&&<small>当前正在另一颗星球学习</small>}</>:<button disabled={busy||!loaded||!courseId} className="study-timer-primary" onClick={()=>run(()=>studyTimer.start(courseId!,taskId))}><Play size={20}/>开始学习</button>}</div>{error&&<p className="study-timer-error" role="alert">{error}<button aria-label="重新读取计时" onClick={()=>void studyTimer.refresh()}><RefreshCw size={16}/></button></p>}</section>;
}
