import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { ZodError } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { AIError } from '../ai/catalog';
import { clientRateLimitKey } from '../config/rate-limit';
import { TaskCompletionError } from '../services/taskCompletion';
import { generatePlanet,planetCatalog,confirmPlanet,listPlanets,getPlanet,submitPlanetAnswer,usesNativePlanetGenerator,regeneratePlanetPreview,regenerateStoredPlanet,planetPreviewRegenerationInput,planetRegenerationInput } from './planets';
import { startPlanetGenerationJob,getPlanetGenerationJob,startPlanetWorkJob } from './planetJobs';
import { publicGenerationError } from './generationErrors';
export function planetRouter(db:PrismaClient){const router=Router();
 // An invalid supplied token must never quietly become an anonymous generation.
 router.use((req,res,next)=>req.headers.authorization?authMiddleware(req,res,next):next());
 const failure=(res:any,e:unknown)=>{const safe=publicGenerationError(e instanceof ZodError?{code:'VALIDATION'}:e instanceof TaskCompletionError?{code:'NOT_FOUND'}:e,undefined,'PLANET_ERROR');return res.status(e instanceof ZodError?400:e instanceof AIError||e instanceof TaskCompletionError?e.status:safe.status).json({code:safe.code,error:safe.message,failure:safe.failure});};
 router.get('/catalog',(req,res)=>res.json(planetCatalog((req as AuthRequest).userId)));
 router.post('/generate',rateLimit({windowMs:15*60_000,limit:12,keyGenerator:req=>clientRateLimitKey(req),standardHeaders:true,legacyHeaders:false,message:{code:'RATE_LIMITED',error:'星球生成较频繁，请稍后重试'}}),async(req,res)=>{const abort=new AbortController();res.on('close',()=>{if(!res.writableEnded)abort.abort();});try{if(usesNativePlanetGenerator(req.body)){res.status(202).json(await startPlanetGenerationJob(db,req.body,(req as AuthRequest).userId));return;}const result=await generatePlanet(req.body,(req as AuthRequest).userId,abort.signal);if(!abort.signal.aborted)res.json(result);}catch(e){if(!abort.signal.aborted)failure(res,e);}});
 router.get('/generation-jobs/:id',async(req,res)=>{try{res.json(await getPlanetGenerationJob(db,String(req.params.id),(req as AuthRequest).userId,String(req.headers['x-planet-job-token']||'')));}catch(e){failure(res,e);}});
 const regenLimit=rateLimit({windowMs:15*60_000,limit:24,keyGenerator:req=>clientRateLimitKey(req),standardHeaders:true,legacyHeaders:false,message:{code:'RATE_LIMITED',error:'修改生成较频繁，请稍后重试'}});
 router.post('/regenerate-preview',regenLimit,async(req,res)=>{try{const input=planetPreviewRegenerationInput.parse(req.body),userId=(req as AuthRequest).userId;res.status(202).json(await startPlanetWorkJob(db,signal=>regeneratePlanetPreview(input,userId,signal),userId,undefined,{kind:input.kind}));}catch(e){failure(res,e);}});
 router.use(authMiddleware);
 router.post('/:id/regenerate',regenLimit,async(req,res)=>{try{const input=planetRegenerationInput.parse(req.body),userId=(req as AuthRequest).userId!,id=String(req.params.id);await getPlanet(db,userId,id);res.status(202).json(await startPlanetWorkJob(db,signal=>regenerateStoredPlanet(db,userId,id,input,signal),userId,undefined,{kind:input.kind}));}catch(e){failure(res,e);}});
 router.get('/',async(req,res)=>{try{res.json({planets:await listPlanets(db,(req as AuthRequest).userId!)});}catch(e){failure(res,e);}});
 router.post('/confirm',async(req,res)=>{try{res.json({planet:await confirmPlanet(db,(req as AuthRequest).userId!,req.body)});}catch(e){failure(res,e);}});
 router.get('/:id',async(req,res)=>{try{res.json({planet:await getPlanet(db,(req as AuthRequest).userId!,String(req.params.id))});}catch(e){failure(res,e);}});
 router.post('/:id/answers',async(req,res)=>{try{res.json(await submitPlanetAnswer(db,(req as AuthRequest).userId!,String(req.params.id),req.body));}catch(e){failure(res,e);}});
 return router;
}
