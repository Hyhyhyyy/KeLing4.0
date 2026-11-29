import { Prisma,PrismaClient } from '@prisma/client';
import { courseMastery } from './nodeMastery';
import { timedLearningProjection } from './studyTimer';
type Db=PrismaClient|Prisma.TransactionClient;
export async function projectLearningCourses<T extends {id:string;totalStudyMinutes?:number;masteryLevel?:number}>(db:Db,userId:string,courses:T[]){
 const timed=await timedLearningProjection(db,userId);
 return Promise.all(courses.map(async course=>{const mastery=await courseMastery(db,userId,course.id),ms=timed.byCourse[course.id]||0;return {...course,masteryLevel:mastery.ratio,knowledgeNodeCount:mastery.total,masteredNodeCount:mastery.mastered,totalStudyMinutes:Math.floor(ms/60000),totalStudyMs:ms,historicalStudyMinutes:course.totalStudyMinutes||0,studySessionCount:timed.courseSessionCounts[course.id]||0,lastStudiedAt:timed.lastStudiedAt[course.id]||null};}));
}
