import { PrismaClient } from '@prisma/client';
import { listPlanets } from '../learning/planets';
import { planetNotebook } from '../learning/planetNotebook';
import { timedLearningProjection } from '../learning/studyTimer';
import { courseMastery } from '../learning/nodeMastery';

/** Learning history is diagnostic context, not an authoritative textbook citation. */
export async function planningLearningContext(db:PrismaClient,userId:string,courseId:string){
 const mastery=await courseMastery(db,userId,courseId);
 const planets=(await listPlanets(db,userId)).filter(p=>p.courseId===courseId);
 const notebooks=await Promise.all(planets.map(p=>planetNotebook(db,userId,p.id)));
 const time=await timedLearningProjection(db,userId);
 const entries=notebooks.flatMap(n=>n.entries.map(e=>({...e,planetId:n.planetId}))).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,16);
 return {courseId,mastery:{mastered:mastery.mastered,total:mastery.total,ratio:mastery.ratio,nodes:mastery.nodes.slice(0,80).map(n=>({id:n.id,name:n.name,status:n.status}))},
  study:{elapsedMinutes:Math.floor((time.byCourse[courseId]||0)/60000),lastStudiedAt:time.lastStudiedAt[courseId]??null},
  notebook:entries.map(e=>({kind:e.kind,title:e.title,content:e.content.slice(0,1200),createdAt:e.createdAt})),
  guidance:'学习记录是待核实的学习表现，不是知识正确性的证明。优先复习错题与未掌握知识点，结合学习时长调整负担；已掌握不等于无需复习。任务 sourceIds 只能引用 sources 中的教材资料，不能引用此处的对话或计时。'};
}
