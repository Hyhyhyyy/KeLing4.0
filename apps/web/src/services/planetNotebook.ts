import api from './api';
import {getGuestSessionId,subscribeGuestSession} from './guestSession';
import {describeResponse,notebookReferenceAnswer} from '../pages/Planets/practiceAnswers';
import {planetAPI,guestPlanetAnswerReceipts} from './planets';
export type NotebookEntry={id:string;kind:string;title:string;content:string;createdAt:string};
export type PlanetNotebookData={title:string;entries:NotebookEntry[]};
const notebookScope=()=>getGuestSessionId()||localStorage.getItem('token')||'signed-out';
const pending=new Map<string,{scope:string;planetId:string;id:string;title:string;content:string;kind:string}>();
const guestEntries=new Map<string,NotebookEntry[]>();
let active:string|undefined;
subscribeGuestSession(()=>{guestEntries.clear();pending.clear();active=undefined;});
export function setNotebookPlanet(id?:string){active=id;}
export function currentNotebookPlanet(){return active;}
export async function recordPlanetDialogue(planetId:string,id:string,title:string,content:string,kind='dialogue'){
 if(getGuestSessionId()){const entries=guestEntries.get(planetId)||[];if(!entries.some(e=>e.id===id))entries.push({id,title,content,kind,createdAt:new Date().toISOString()});guestEntries.set(planetId,entries);}
 else {const scope=notebookScope(),key=scope+':'+planetId+':'+id;pending.set(key,{scope,planetId,id,title,content,kind});window.dispatchEvent(new Event('keling:learning-changed'));await api.post('/learning/v1/planets/'+encodeURIComponent(planetId)+'/notebook/events',{id,title,content,...(kind==='supplement'?{kind}: {})});pending.delete(key);}
 window.dispatchEvent(new Event('keling:learning-changed'));
}
export async function retryNotebook(planetId:string){for(const item of [...pending.values()].filter(item=>item.planetId===planetId&&item.scope===notebookScope()))await recordPlanetDialogue(item.planetId,item.id,item.title,item.content,item.kind);}
export function pendingNotebookCount(planetId:string){return [...pending.values()].filter(item=>item.planetId===planetId&&item.scope===notebookScope()).length;}
/** Export locally pending events even when reading the saved notebook failed. */
export function exportPlanetNotebook(planetId:string,notebook:PlanetNotebookData|null):string{
 const saved=notebook?.entries.map(entry=>'## '+entry.title+'\n'+entry.content).join('\n\n')||'';
 const unsynced=[...pending.values()].filter(item=>item.planetId===planetId&&item.scope===notebookScope()).map(item=>'## [未同步] '+item.title+'\n'+item.content).join('\n\n');
 return '# '+(notebook?.title||'本星球学习笔记')+'\n\n'+saved+(unsynced?'\n\n# 待同步记录\n\n以下内容尚未确认保存到服务器，请保留此文件。\n\n'+unsynced:'');
}
export async function getPlanetNotebook(id:string):Promise<PlanetNotebookData>{
 if(!getGuestSessionId())return (await api.get<PlanetNotebookData>('/learning/v1/planets/'+encodeURIComponent(id)+'/notebook')).data;
 const planet=await planetAPI.get(id),entries=[...(guestEntries.get(id)||[])];
 for(const receipt of guestPlanetAnswerReceipts(id)){const feedback=receipt.feedback;if(feedback.correct)continue;const questions=receipt.planet.draft.regions.flatMap(region=>region.questions);for(const question of questions){if(question.id!==receipt.questionId||question.kind==='short_answer')continue;const answer=receipt.planet.progress.answers[question.id];if(!answer||answer.correct)continue;entries.push({id:'mistake:'+receipt.requestId+':'+question.id,kind:'mistake',title:question.prompt,content:'我的作答：'+describeResponse(question,answer)+'\n参考答案：'+notebookReferenceAnswer(question)+'\n参考解析：'+question.explanation,createdAt:receipt.planet.updatedAt});}}

 const {teachbackAPI}=await import('./teachback');
 for(const session of await teachbackAPI.listForCourse(planet.courseId))for(const turn of session.turns){entries.push({id:'teachback:'+turn.id,kind:'teachback',title:'教星芽 · '+session.regionTitle,content:'我的讲解：'+turn.studentText+'\n星芽：'+(turn.assistant?Object.values(turn.assistant).filter(v=>typeof v==='string').join('\n'):turn.status==='RUNNING'?'正在回应':turn.error?.message||'尚无回应'),createdAt:turn.createdAt});}
 return {title:planet.draft.title,entries};
}
