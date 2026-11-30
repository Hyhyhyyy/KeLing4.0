import {Router} from 'express';
import rateLimit from 'express-rate-limit';
import {PrismaClient} from '@prisma/client';
import {ZodError} from 'zod';
import {authMiddleware,AuthRequest} from '../middleware/auth';
import {AIError} from '../ai/catalog';
import {startArcade,finishArcade} from '../services/arcade';
export function arcadeRouter(db:PrismaClient){const router=Router();router.use(authMiddleware);router.use(rateLimit({windowMs:60000,limit:30,keyGenerator:req=>'arcade:'+String((req as AuthRequest).userId),standardHeaders:true,legacyHeaders:false,message:{code:'RATE_LIMITED',error:'操作较频繁，请稍后再试'}}));
 const fail=(res:any,e:unknown)=>e instanceof ZodError?res.status(400).json({code:'VALIDATION',error:'航行记录格式不正确'}):e instanceof AIError?res.status(e.status).json({code:e.code,error:e.message}):res.status(500).json({code:'ARCADE_ERROR',error:'结算暂未完成，请保留记录重试'});
 router.post('/runs',async(req,res)=>{try{res.json(await startArcade(db,(req as AuthRequest).userId!,req.body));}catch(e){fail(res,e);}});
 router.post('/runs/:id/finish',async(req,res)=>{try{res.json(await finishArcade(db,(req as AuthRequest).userId!,String(req.params.id),req.body));}catch(e){fail(res,e);}});return router;}
