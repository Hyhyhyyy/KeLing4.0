import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { ZodError } from 'zod';
import { authMiddleware,AuthRequest } from '../middleware/auth';
import { AIError } from '../ai/catalog';
import { StudyTimerService } from './studyTimer';
import { courseMastery } from './nodeMastery';
export function learningProgressRouter(db:PrismaClient){
 const router=Router(),service=new StudyTimerService(db);router.use(['/study-timer','/courses/:courseId/mastery'],(req,res,next)=>{res.setHeader('Cache-Control','no-store');authMiddleware(req,res,next);});
 const user=(req:any)=>(req as AuthRequest).userId!;
 const fail=(res:any,error:unknown)=>error instanceof ZodError?res.status(400).json({code:'VALIDATION',error:'请检查学习操作的参数'}):error instanceof AIError?res.status(error.status).json({code:error.code,error:error.message}):res.status(500).json({code:'LEARNING_PROGRESS_FAILED',error:'学习记录未能更新，请刷新后重试'});
 router.get('/study-timer',async(req,res)=>{try{res.json(await service.current(user(req)));}catch(error){fail(res,error);}});
 router.post('/study-timer/start',async(req,res)=>{try{res.json(await service.start(user(req),req.body));}catch(error){fail(res,error);}});
 router.post('/study-timer/:id/actions',async(req,res)=>{try{res.json(await service.action(user(req),String(req.params.id),req.body));}catch(error){fail(res,error);}});
 router.get('/courses/:courseId/mastery',async(req,res)=>{try{res.json(await courseMastery(db,user(req),String(req.params.courseId)));}catch(error){fail(res,error);}});
 return router;
}
