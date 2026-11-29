import { createHash } from 'node:crypto';
import { Prisma,PrismaClient } from '@prisma/client';
import type { CourseMastery,LearningNodeContent,TeachbackSession,TeachbackTurn } from '@keling/shared';
import { knowledgeNodeContentKey } from '@keling/shared';
import { AIError } from '../ai/catalog';
import { mutateOwnedTask } from '../services/taskMutations';
type Db=PrismaClient|Prisma.TransactionClient;
const MODE='LEARNING_NODE_MASTERY',owner=(userId:string)=>'mastery:user:'+userId;
const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
export function nodeContent(row:{id:string;name:string;description:string;parentIds:string}):LearningNodeContent{let parentIds:string[]=[];try{const ids=JSON.parse(row.parentIds);if(Array.isArray(ids))parentIds=ids.filter((id:unknown)=>typeof id==='string');}catch{}return {id:row.id,name:row.name,description:row.description,parentIds};}
export const nodeFingerprint=(node:LearningNodeContent)=>hash(knowledgeNodeContentKey(node));
/** Separate reads must never attach evidence to a different version of a node's content. */
export function publicNodeMasteryLevel(row:Parameters<typeof nodeContent>[0],mastery:CourseMastery):0|1{
 const current=mastery.nodes.find(node=>node.id===row.id);
 return current?.status==='mastered'&&current.fingerprint===nodeFingerprint(nodeContent(row))?1:0;
}
export async function currentLearningNode(db:Db,userId:string,courseId:string,nodeId:string){const course=await db.course.findFirst({where:{id:courseId,userId,isArchived:false}});if(!course)throw new AIError('NOT_FOUND','课程或知识点不存在',404);const row=await db.knowledgeNode.findFirst({where:{id:nodeId,courseId}});if(!row)throw new AIError('NOT_FOUND','课程或知识点不存在',404);const node=nodeContent(row);return {course,node:{...node,courseId,fingerprint:nodeFingerprint(node)}};}
export async function courseMastery(db:Db,userId:string,courseId:string):Promise<CourseMastery>{
 if(!await db.course.findFirst({where:{id:courseId,userId},select:{id:true}}))throw new AIError('NOT_FOUND','课程不存在',404);
 const [rows,evidence]=await Promise.all([db.knowledgeNode.findMany({where:{courseId},orderBy:{createdAt:'asc'}}),db.agentRun.findMany({where:{mode:MODE,userId:owner(userId),courseId,status:'SUCCEEDED'},select:{result:true}})]);
 const proofs=new Map<string,any>();for(const row of evidence)try{const value=JSON.parse(row.result);if(value.schema===1&&value.assessment?.verdict==='demonstrated')proofs.set(value.nodeId,value);}catch{}
 const nodes=rows.map(row=>{const node=nodeContent(row),fingerprint=nodeFingerprint(node),proof=proofs.get(node.id),valid=proof?.fingerprint===fingerprint;return {...node,fingerprint,status:valid?'mastered' as const:'unmastered' as const,...(valid?{evidence:{sessionId:proof.sessionId,round:proof.round,turnId:proof.turnId,reviewedAt:proof.reviewedAt}}:{})};});
 const mastered=nodes.filter(node=>node.status==='mastered').length;return {courseId,mastered,total:nodes.length,ratio:nodes.length?mastered/nodes.length:0,nodes};
}
/** Called only after strict teaching-output validation and successful turn persistence. */
export async function recordNodeMastery(db:Db,userId:string,session:TeachbackSession,turn:TeachbackTurn){
 const snapshot=session.source.node,assessment=turn.assistant?.nodeAssessment;if(!snapshot||!session.courseId||!assessment||assessment.verdict!=='demonstrated')return;
 const write=async(tx:Prisma.TransactionClient)=>{
  let current;try{current=await currentLearningNode(tx,userId,session.courseId!,snapshot.id);}catch(error){if(error instanceof AIError&&error.code==='NOT_FOUND')return;throw error;}
  if(current.node.fingerprint!==snapshot.fingerprint)return;
  const id='nm_'+hash(userId+'|'+snapshot.id).slice(0,40),at=new Date(),result=JSON.stringify({schema:1,nodeId:snapshot.id,fingerprint:snapshot.fingerprint,sourceFingerprint:session.source.fingerprint,sessionId:session.id,turnId:turn.id,round:turn.round,reviewedAt:at.toISOString(),assessment});
  await tx.agentRun.upsert({where:{id},create:{id,userId:owner(userId),courseId:session.courseId!,goal:'知识点教学审核依据',mode:MODE,startDate:'',examDate:'',dailyMinutes:0,status:'SUCCEEDED',result,toolTokenHash:'',expiresAt:new Date('2099-01-01T00:00:00Z')},update:{result,status:'SUCCEEDED'}});
  const mastery=await courseMastery(tx,userId,session.courseId!);if(mastery.total>0&&mastery.ratio>=.8)await tx.userAchievement.updateMany({where:{userId,achievementId:'mastery_80',isUnlocked:false},data:{progress:1,isUnlocked:true,unlockedAt:at}});
 };
 if('$transaction'in db)await mutateOwnedTask(db as PrismaClient,userId,write);else await write(db as Prisma.TransactionClient);
}
