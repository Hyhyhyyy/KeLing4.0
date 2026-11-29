export type LearningNodeContent = { id:string; name:string; description:string; parentIds:string[] };
export type NodeMasteryEvidenceSummary = { sessionId:string; round:number; turnId:string; reviewedAt:string };
export type NodeMastery = LearningNodeContent & { fingerprint:string; status:'unmastered'|'mastered'; evidence?:NodeMasteryEvidenceSummary };
export type CourseMastery = { courseId:string; mastered:number; total:number; ratio:number; nodes:NodeMastery[] };
export type StudyTimerSession = {
  id:string;courseId:string;courseName:string;taskId?:string;
  status:'RUNNING'|'PAUSED'|'STOPPED';version:number;
  /** Total actual timer milliseconds as of asOf, including any currently running interval. */
  elapsedMs:number;asOf:string;runningSince:string|null;
  startedAt:string;updatedAt:string;creditedMinutes:number;
};
export type StudyTimerResponse = { session:StudyTimerSession|null;serverNow:string };
export type StudyTimerStartInput = {courseId:string;taskId?:string;clientRequestId:string};
export type StudyTimerActionInput = {action:'pause'|'resume'|'stop';expectedVersion:number;clientRequestId:string};
/** Same canonical UTF-8 content on server/Web/Android; coordinates and visual style have no role. */
export function knowledgeNodeContentKey(node:LearningNodeContent):string {
  return JSON.stringify([node.id,node.name.trim().replace(/\r\n/g,'\n'),node.description.trim().replace(/\r\n/g,'\n'),[...new Set(node.parentIds)].sort()]);
}
export async function fingerprintKnowledgeNode(node:LearningNodeContent):Promise<string>{
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(knowledgeNodeContentKey(node)));
  return Array.from(new Uint8Array(digest),value=>value.toString(16).padStart(2,'0')).join('');
}
/** Display projection only; it never writes time, awards mastery or changes session state. */
export function studyTimerElapsed(session:StudyTimerSession,now=Date.now()):number{
  return Math.max(0,session.elapsedMs+(session.status==='RUNNING'?Math.max(0,now-Date.parse(session.asOf)):0));
}
