import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { ZodError } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { clientRateLimitKey } from '../config/rate-limit';
import { AIError } from '../ai/catalog';
import { TeachbackService } from './teachback';
import { teachbackAttachmentCapabilities } from './teachbackAttachments';

export function teachbackRouter(db: PrismaClient) {
  const router = Router(), service = new TeachbackService(db);
  router.use((req, res, next) => { res.setHeader('Cache-Control', 'no-store'); return req.headers.authorization ? authMiddleware(req, res, next) : next(); });
  const access = (req: any) => ({ userId: (req as AuthRequest).userId, token: typeof req.headers['x-teachback-token'] === 'string' ? req.headers['x-teachback-token'] : '' });
  const fail = (res: any, error: unknown) => error instanceof ZodError ? res.status(400).json({ code: 'VALIDATION', error: '教学输入格式或长度不正确' }) : error instanceof AIError ? res.status(error.status).json({ code: error.code, error: error.message }) : res.status(500).json({ code: 'TEACHBACK_ERROR', error: '教学操作未完成，原档案已保留，请刷新重试' });
  const limit = rateLimit({ windowMs: 15 * 60_000, limit: 36, keyGenerator: req => clientRateLimitKey(req), standardHeaders: true, legacyHeaders: false, message: { code: 'RATE_LIMITED', error: '教学请求较频繁，请稍后继续' } });
  router.get('/attachment-capabilities', (req,res)=>res.json(teachbackAttachmentCapabilities(!access(req).userId)));
  router.post('/sessions/:id/attachments', limit, async(req,res)=>{try{res.status(202).json(await service.attachments.create(String(req.params.id),req.body,access(req)));}catch(error){fail(res,error);}});
  router.get('/sessions/:id/attachments', async(req,res)=>{try{res.json(await service.attachments.list(String(req.params.id),access(req)));}catch(error){fail(res,error);}});
  router.get('/sessions/:id/attachments/:attachmentId', async(req,res)=>{try{res.json(await service.attachments.get(String(req.params.id),String(req.params.attachmentId),access(req)));}catch(error){fail(res,error);}});
  router.post('/sessions/:id/attachments/:attachmentId/cancel', async(req,res)=>{try{res.json(await service.attachments.cancel(String(req.params.id),String(req.params.attachmentId),access(req)));}catch(error){fail(res,error);}});
  router.post('/sessions', limit, async (req, res) => { try { res.json(await service.create(req.body, access(req))); } catch (error) { fail(res, error); } });
  router.get('/sessions', async (req, res) => { try { res.json(await service.list(req.query, access(req))); } catch (error) { fail(res, error); } });
  router.get('/sessions/:id', async (req, res) => { try { res.json(await service.get(String(req.params.id), access(req))); } catch (error) { fail(res, error); } });
  router.post('/sessions/:id/turns', limit, async (req, res) => { try { res.status(202).json(await service.turn(String(req.params.id), req.body, access(req))); } catch (error) { fail(res, error); } });
  router.post('/sessions/:id/cancel', async (req, res) => { try { res.json(await service.action(String(req.params.id), 'cancel', req.body, access(req))); } catch (error) { fail(res, error); } });
  router.post('/sessions/:id/rounds', limit, async (req, res) => { try { res.json(await service.action(String(req.params.id), 'round', req.body, access(req))); } catch (error) { fail(res, error); } });
  return router;
}
