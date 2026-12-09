import { INTERNAL_NOTE_TYPES } from '../services/internalNotes';
import { createHash } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { PLANET_NOTE_TYPE, PlanetRecord, TeachbackSession } from '@keling/shared';
import { AIError } from '../ai/catalog';
import { getPlanet } from './planets';
export type NotebookEntry={id:string;kind:'mistake'|'dialogue'|'teachback'|'supplement'|'legacy';title:string;content:string;createdAt:string};
const TYPE='PLANET_LEARNING_NOTE';
const inputSchema=z.object({id:z.string().min(1).max(160),title:z.string().min(1).max(300),content:z.string().min(1).max(100000),kind:z.enum(['dialogue','supplement']).optional()}).strict();
const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
export function mistakeEntries(stored:any):NotebookEntry[]{
 const record:PlanetRecord=stored.record, entries:NotebookEntry[]=[];
 for(const [id,receipt] of Object.entries({...stored.answerHistory,...stored.answerRequests}) as [string,any][]){
  if(receipt.feedback?.correct)continue;
  const region=record.draft.regions.find(r=>r.questions.some(q=>q.id===receipt.questionId)),q=receipt.questionSnapshot??region?.questions.find(q=>q.id===receipt.questionId);
  if(!q||q.kind==='short_answer')continue;
  const response=receipt.response??{selectedIndex:receipt.selectedIndex};
  const show=(r:any)=>r.text??(r.orderedIndices??r.selectedIndices??[r.selectedIndex]).map((i:number)=>q.options[i]??String(i)).join('、');
  const answer=q.referenceAnswer??q.acceptedAnswers?.join(' / ')??(q.answerIndices??[q.answerIndex]).map((i:number)=>q.options[i]).join('、');
  entries.push({id:'answer:'+id,kind:'mistake',title:(receipt.regionTitle??region?.title??'知识点')+' · 错题',createdAt:receipt.createdAt||record.createdAt,content:`题目：${q.prompt}\n我的答案：${show(response)}\n参考答案：${answer}\n解析：${receipt.feedback.explanation}\n复习线索：回到「${(receipt.regionTitle??region?.title??'知识点')}」解释错误原因，再尝试同类练习。\n来源：${(receipt.sourceSnapshot??q.practiceResearch?.sources??record.draft.research?.sources??[]).filter((s:any)=>(q.sourceIds||[]).includes(s.id)).map((s:any)=>s.title+' '+s.url+'\n'+s.snippet).join('\n')}`});
 }
 return entries;
}
export async function planetNotebook(db:PrismaClient,userId:string,id:string){
 const planet=await getPlanet(db,userId,id);
 const [source,notes,runs]=await Promise.all([db.note.findFirst({where:{id,userId,sourceType:PLANET_NOTE_TYPE}}),db.note.findMany({where:{userId,sourceType:TYPE,tags:JSON.stringify([id])}}),db.agentRun.findMany({where:{userId:'teachback:user:'+userId,mode:'LEARNING_PLANET_TEACHBACK',courseId:planet.courseId}})]);
 const entries=mistakeEntries(JSON.parse(source!.content));
 for(const note of notes)entries.push(JSON.parse(note.content));
 for(const run of runs){const session:TeachbackSession=JSON.parse(run.result).session;if(session.planetId!==id&&session.courseId!==planet.courseId)continue;for(const turn of session.turns)entries.push({id:'teachback:'+turn.id,kind:'teachback',title:session.regionTitle+' · 教星芽',createdAt:turn.createdAt,content:`我的讲解：${turn.studentText}\n星芽：${turn.assistant?turn.assistant.reflection+'\n'+turn.assistant.question:'回应尚未完成'}${turn.assistant?.review?'\n复习线索：'+turn.assistant.review.nextStep:''}
资料来源：${session.source.sources.map(s=>s.title+' '+s.url).join('\n')}
辅助附件：${(turn.attachments||[]).map(a=>a.name+'\n'+a.spans.map(s=>s.text).join('\n')).join('\n')}`});}
 entries.sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id));
 return {planetId:id,courseId:planet.courseId,title:planet.draft.title+' · 智能学习笔记',entries,updatedAt:entries[entries.length-1]?.createdAt??planet.updatedAt};
}
export async function appendNotebook(db:PrismaClient,userId:string,id:string,raw:unknown){
 await getPlanet(db,userId,id);const input=inputSchema.parse(raw),entry:NotebookEntry={...input,kind:input.kind??'dialogue',createdAt:new Date().toISOString()},noteId='pnb_'+hash(userId+'|'+id+'|'+input.id);
 const previous=await db.note.findFirst({where:{id:noteId,userId}});
 if(previous){const old=JSON.parse(previous.content);if(old.title!==entry.title||old.content!==entry.content||old.kind!==entry.kind)throw new AIError('IDEMPOTENCY_CONFLICT','笔记编号已用于不同内容',409);}
 else await db.note.upsert({where:{id:noteId},create:{id:noteId,userId,title:input.title,content:JSON.stringify(entry),sourceType:TYPE,tags:JSON.stringify([id])},update:{}});
 const saved=await db.note.findUnique({where:{id:noteId}});const actual=JSON.parse(saved!.content);if(actual.title!==entry.title||actual.content!==entry.content||actual.kind!==entry.kind)throw new AIError('IDEMPOTENCY_CONFLICT','笔记编号已用于不同内容',409);
 return planetNotebook(db,userId,id);
}
export async function importNotebook(db:PrismaClient,userId:string,id:string,raw:unknown){
 const {noteId}=z.object({noteId:z.string().min(1).max(160)}).strict().parse(raw);await getPlanet(db,userId,id);
 const note=await db.note.findFirst({where:{id:noteId,userId,sourceType:{notIn:INTERNAL_NOTE_TYPES}}});if(!note)throw new AIError('NOT_FOUND','原笔记不存在',404);
 if(note.content.length>100000)throw new AIError('NOTE_TOO_LONG','原笔记超过100000字，原文仍保留；请联系维护者导出',400);
 return appendNotebook(db,userId,id,{id:'legacy:'+noteId,title:('原笔记 · '+note.title).slice(0,300),content:note.content,kind:'supplement'});
}
