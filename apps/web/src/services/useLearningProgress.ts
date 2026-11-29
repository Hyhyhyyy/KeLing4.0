import { useCallback,useEffect,useState,useSyncExternalStore } from 'react';
import { studyTimerElapsed,type CourseMastery } from '@keling/shared';
import { getCourseMastery,studyTimer } from './learningProgress';
export function useStudyTimer(){
 const state=useSyncExternalStore(studyTimer.subscribe,studyTimer.getSnapshot),[now,setNow]=useState(()=>performance.now());
 useEffect(()=>{const disconnect=studyTimer.connect();const timer=setInterval(()=>setNow(performance.now()),1000);return()=>{clearInterval(timer);disconnect();};},[]);
 return {...state,elapsedMs:state.session?studyTimerElapsed(state.session,state.serverNow+Math.max(0,now-state.sampledAt)):0};
}
export function useCourseMastery(courseId?:string){
 const [saved,setSaved]=useState<{courseId:string;value:CourseMastery}|null>(null),[failure,setFailure]=useState<{courseId:string;message:string}|null>(null),[revision,setRevision]=useState(0);
 const refresh=useCallback(()=>setRevision(value=>value+1),[]);
 useEffect(()=>{let alive=true;if(courseId)void getCourseMastery(courseId).then(next=>{if(alive){setSaved({courseId,value:next});setFailure(null);}}).catch(()=>{if(alive)setFailure({courseId,message:'节点点亮记录未能读取，请重试。'});});return()=>{alive=false;};},[courseId,revision]);
 useEffect(()=>{window.addEventListener('focus',refresh);window.addEventListener('keling:learning-changed',refresh);return()=>{window.removeEventListener('focus',refresh);window.removeEventListener('keling:learning-changed',refresh);};},[refresh]);
 return {value:saved&&saved.courseId===courseId?saved.value:null,error:failure&&failure.courseId===courseId?failure.message:'',refresh};
}
