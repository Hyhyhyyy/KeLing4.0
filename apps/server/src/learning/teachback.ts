import { createHash, createHmac, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { TEACHBACK_MAX_ROUNDS, TEACHBACK_MAX_TEXT, validatePlanetDraft } from '@keling/shared';
import type { PlanetDraft, TeachbackSession, TeachbackSessionResponse, TeachbackTurn } from '@keling/shared';
import { AIError } from '../ai/catalog';
import { nativeAiBridge } from '../ai/native';
import { requireJwtSecret } from '../config/security';
import { retainBackground, RetainBackground } from '../services/background';
import { getPlanet } from './planets';
import { generateTeachback, TeachbackContext, TeachbackGenerator, validateTeachbackOutput } from './teachbackModel';

const MODE = 'LEARNING_PLANET_TEACHBACK';
const REQUEST_MS = 150_000;
const MAX_ATTEMPTS = 27;
const hash = (value: unknown) => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');
const requestId = z.string().min(8).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9_-]+$/).refine(value => !['constructor', 'prototype', '__proto__'].includes(value));
const identifier = z.string().min(1).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/);
export const teachbackStartInput = z.object({ planetId: identifier.optional(), preview: z.object({ draft: z.unknown(), draftToken: z.string().min(1).max(3000) }).strict().optional(), regionId: identifier, clientRequestId: requestId }).strict().refine(value => Number(!!value.planetId) + Number(!!value.preview) === 1);
export const teachbackTurnInput = z.object({ clientRequestId: requestId, expectedVersion: z.number().int().min(1), text: z.string().trim().min(1).max(TEACHBACK_MAX_TEXT), usedNotes: z.boolean() }).strict();
export const teachbackActionInput = z.object({ clientRequestId: requestId, expectedVersion: z.number().int().min(1) }).strict();
export type TeachbackAccess = { userId?: string; token?: string };
type Stored = { schema: 1; session: TeachbackSession; context: TeachbackContext; origin: 'saved' | 'preview'; startHash: string; requestHashes: Record<string, string>; actions: Record<string, string> };
type Row = { id: string; result: string; status: string; expiresAt: Date; userId: string };
const controllers = new Map<string, AbortController>();
const sessionOwner = (userId: string) => 'teachback:user:' + userId;
const notFound = () => new AIError('NOT_FOUND', '教学档案不存在或无权访问', 404);
const conflict = () => new AIError('TEACHBACK_CONFLICT', '教学档案已更新，请刷新后再操作', 409);

export function teachbackSnapshot(draft: PlanetDraft, regionId: string) {
  const region = draft.regions.find(value => value.id === regionId);
  if (!region) throw notFound();
  const sources = (draft.research?.sources || []).filter(source => !region.sourceIds?.length || region.sourceIds.includes(source.id));
  const context: TeachbackContext = { level: draft.level, goal: draft.goal, ...(draft.research?.intent ? { intent: draft.research.intent } : {}), ...(draft.meaningAnalysis ? { meaning: draft.meaningAnalysis } : {}) };
  const value = { subject: draft.subject, regionTitle: region.title, context, lesson: region.lesson, objectives: region.objectives, sources };
  return { subject: value.subject, regionTitle: value.regionTitle, context, source: { fingerprint: hash(value), savedAt: new Date().toISOString(), lesson: region.lesson, objectives: region.objectives, sources } };
}

function decode(row: Row): Stored {
  try {
    const stored = JSON.parse(row.result) as Stored;
    if (stored.schema !== 1 || stored.session.id !== row.id || !Array.isArray(stored.session.turns) || stored.session.turns.length > MAX_ATTEMPTS) throw new Error();
    return stored;
  } catch { throw new AIError('TEACHBACK_RECORD_INVALID', '教学档案格式异常，请保留页面并联系维护者', 409); }
}

export class TeachbackService {
  constructor(private db: PrismaClient, private generate: TeachbackGenerator = generateTeachback, private retain: RetainBackground = retainBackground) {}

  private ownerWhere(id: string, access: TeachbackAccess) {
    if (access.userId) return { id, mode: MODE, userId: sessionOwner(access.userId) };
    if (!access.token || !/^[a-f0-9]{64}$/.test(access.token)) throw notFound();
    return { id, mode: MODE, userId: { startsWith: 'teachback:guest:' }, toolTokenHash: hash(access.token) };
  }

  private async load(id: string, access: TeachbackAccess): Promise<Row> {
    const where = this.ownerWhere(id, access);
    let row = await this.db.agentRun.findFirst({ where });
    if (!row) throw notFound();
    if (row.status === 'RUNNING' && row.expiresAt.getTime() <= Date.now()) {
      const stored = decode(row), active = stored.session.turns.find(turn => turn.status === 'RUNNING');
      if (active) {
        controllers.get(active.id)?.abort();
        active.status = 'FAILED'; active.completedAt = new Date().toISOString();
        active.error = { code: 'TIMEOUT', message: '回应超时或服务曾中断，原讲解已保留，可重新发送' };
        stored.session.status = 'READY'; this.bump(stored);
        await this.cas(row, stored);
        row = await this.db.agentRun.findFirst({ where });
        if (!row) throw notFound();
      }
    }
    return row;
  }

  private bump(stored: Stored) { stored.session.version++; stored.session.updatedAt = new Date().toISOString(); }
  private async cas(row: Row, stored: Stored, expiresAt?: Date) {
    const result = JSON.stringify(stored);
    if (result.length > 450_000) throw new AIError('TEACHBACK_LIMIT', '本档案已达到保存范围，请另开新一轮教学档案', 409);
    const changed = await this.db.agentRun.updateMany({ where: { id: row.id, mode: MODE, userId: row.userId, result: row.result, status: row.status }, data: { result, status: stored.session.status, ...(expiresAt ? { expiresAt } : {}) } });
    return changed.count === 1;
  }

  private async present(stored: Stored, access: TeachbackAccess): Promise<TeachbackSession> {
    const session = structuredClone(stored.session);
    if (stored.origin === 'preview') { session.sourceStatus = 'SNAPSHOT'; return session; }
    if (!access.userId) throw notFound();
    try {
      const planet = await getPlanet(this.db, access.userId, session.planetId);
      session.sourceStatus = teachbackSnapshot(planet.draft, session.regionId).source.fingerprint === session.source.fingerprint ? 'CURRENT' : 'STALE';
    } catch (error) {
      if (error instanceof AIError && ['NOT_FOUND', 'INVALID_PLANET_RECORD'].includes(error.code) || (error as { status?: number })?.status === 404) session.sourceStatus = 'STALE';
      else throw error;
    }
    return session;
  }

  async create(raw: unknown, access: TeachbackAccess): Promise<TeachbackSessionResponse> {
    const input = teachbackStartInput.parse(raw);
    let draft: PlanetDraft, origin: Stored['origin'], token = '';
    if (input.planetId) {
      if (!access.userId) throw new AIError('AUTH_REQUIRED', '请登录后为已保存星球建立教学档案', 401);
      draft = (await getPlanet(this.db, access.userId, input.planetId)).draft; origin = 'saved';
    } else {
      try {
        draft = validatePlanetDraft(input.preview!.draft);
        const claims = jwt.verify(input.preview!.draftToken, requireJwtSecret(), { algorithms: ['HS256'], audience: 'keling-planet-draft', issuer: 'keling-server' }) as { hash: string; owner: string | null };
        if (claims.hash !== hash(draft) || claims.owner && claims.owner !== access.userId) throw new Error();
      } catch { throw new AIError('DRAFT_EXPIRED', '预览签名已失效、内容被修改或属于其他账号，请重新生成预览', 409); }
      origin = 'preview';
      if (!access.userId) token = createHmac('sha256', requireJwtSecret()).update('teachback|' + input.clientRequestId + '|' + input.preview!.draftToken).digest('hex');
    }
    const snapshot = teachbackSnapshot(draft, input.regionId);
    const userId = access.userId ? sessionOwner(access.userId) : 'teachback:guest:' + hash(token);
    const id = 'tb_' + hash(userId + '|' + input.clientRequestId).slice(0, 40);
    const startHash = hash({ planetId: draft.id, regionId: input.regionId, fingerprint: snapshot.source.fingerprint, origin });
    const old = await this.db.agentRun.findFirst({ where: { id, mode: MODE, userId } });
    if (old) {
      const stored = decode(old); if (stored.startHash !== startHash) throw conflict();
      return { session: await this.present(stored, access), ...(token ? { sessionToken: token } : {}) };
    }
    const now = new Date().toISOString();
    const session: TeachbackSession = { id, planetId: draft.id, regionId: input.regionId, subject: snapshot.subject, regionTitle: snapshot.regionTitle, version: 1, round: 1, phase: 'explain', status: 'READY', sourceStatus: origin === 'saved' ? 'CURRENT' : 'SNAPSHOT', source: snapshot.source, turns: [], createdAt: now, updatedAt: now, maxRounds: TEACHBACK_MAX_ROUNDS };
    const stored: Stored = { schema: 1, session, context: snapshot.context, origin, startHash, requestHashes: {}, actions: {} };
    try {
      await this.db.agentRun.create({ data: { id, userId, courseId: draft.id, goal: '教星芽：' + draft.subject, mode: MODE, startDate: '', examDate: '', dailyMinutes: 0, status: 'READY', result: JSON.stringify(stored), toolTokenHash: token ? hash(token) : '', expiresAt: new Date(Date.now() + 86400_000) } });
    } catch (error) {
      if ((error as { code?: string })?.code !== 'P2002') throw error;
      const concurrent = await this.db.agentRun.findFirst({ where: { id, mode: MODE, userId } });
      if (!concurrent || decode(concurrent).startHash !== startHash) throw conflict();
      return { session: await this.present(decode(concurrent), access), ...(token ? { sessionToken: token } : {}) };
    }
    return { session, ...(token ? { sessionToken: token } : {}) };
  }

  async get(id: string, access: TeachbackAccess): Promise<TeachbackSessionResponse> {
    return { session: await this.present(decode(await this.load(id, access)), access) };
  }

  async list(raw: unknown, access: TeachbackAccess) {
    if (!access.userId) throw new AIError('AUTH_REQUIRED', '游客请使用本机保存的档案入口回看', 401);
    const input = z.object({ planetId: identifier, regionId: identifier.optional() }).strict().parse(raw);
    const rows = await this.db.agentRun.findMany({ where: { mode: MODE, userId: sessionOwner(access.userId), courseId: input.planetId }, orderBy: { updatedAt: 'desc' }, take: 30 });
    const sessions: TeachbackSession[] = [];
    for (const row of rows) {
      if (input.regionId && decode(row).session.regionId !== input.regionId) continue;
      sessions.push((await this.get(row.id, access)).session);
    }
    return { sessions };
  }

  async turn(id: string, raw: unknown, access: TeachbackAccess): Promise<TeachbackSessionResponse> {
    const input = teachbackTurnInput.parse(raw), row = await this.load(id, access), stored = decode(row);
    const requestHash = hash({ text: input.text, usedNotes: input.usedNotes });
    if (stored.requestHashes[input.clientRequestId]) {
      if (stored.requestHashes[input.clientRequestId] !== requestHash) throw conflict();
      return { session: await this.present(stored, access) };
    }
    if (stored.actions[input.clientRequestId]) throw conflict();
    const current = await this.present(stored, access);
    if (current.sourceStatus === 'STALE') throw new AIError('TEACHBACK_STALE_SOURCE', '星球讲义已改变，旧教学档案可回看，请为新讲义建立新档案', 409);
    if (stored.session.version !== input.expectedVersion || stored.session.status !== 'READY') throw conflict();
    if (stored.session.phase === 'review') throw new AIError('TEACHBACK_ROUND_COMPLETE', '本轮已进入回看，可开启下一轮补教', 409);
    if (stored.session.turns.length >= MAX_ATTEMPTS) throw new AIError('TEACHBACK_LIMIT', '本教学档案已达到轮次范围，请建立新档案', 409);
    const turn: TeachbackTurn = { id: randomUUID(), requestId: input.clientRequestId, round: stored.session.round, phase: stored.session.phase, studentText: input.text, usedNotes: input.usedNotes, status: 'RUNNING', createdAt: new Date().toISOString() };
    stored.session.turns.push(turn); stored.requestHashes[input.clientRequestId] = requestHash; stored.session.status = 'RUNNING'; this.bump(stored);
    if (!await this.cas(row, stored, new Date(Date.now() + REQUEST_MS))) {
      const latest = decode(await this.load(id, access));
      if (latest.requestHashes[input.clientRequestId] === requestHash) return { session: await this.present(latest, access) };
      throw conflict();
    }
    const controller = new AbortController(); controllers.set(turn.id, controller);
    const pending = this.runTurn(stored, access, turn.id, controller);
    this.retain(pending.catch(() => console.error('Could not persist teachback outcome', id)));
    return { session: stored.session };
  }

  private async runTurn(stored: Stored, access: TeachbackAccess, turnId: string, controller: AbortController) {
    const input = { session: structuredClone(stored.session), context: structuredClone(stored.context), turnId };
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const bridge = nativeAiBridge();
      if (this.generate === generateTeachback && (!bridge || !access.userId && !bridge.publicEnabled)) throw new AIError('NOT_CONFIGURED', '当前公共模型尚未开放教学回应', 503);
      const raw = await Promise.race([this.generate(input, controller.signal), new Promise<never>((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(new AIError('TIMEOUT', '教学回应超时')); }, REQUEST_MS); })]);
      const assistant = validateTeachbackOutput(raw, input);
      const row = await this.load(stored.session.id, access), next = decode(row), active = next.session.turns.find(turn => turn.id === turnId);
      if (controller.signal.aborted || !active || active.status !== 'RUNNING' || next.session.status !== 'RUNNING') return;
      if ((await this.present(next, access)).sourceStatus === 'STALE') throw new AIError('TEACHBACK_STALE_SOURCE', '讲义已改变');
      active.assistant = assistant; active.status = 'SUCCEEDED'; active.completedAt = new Date().toISOString();
      next.session.phase = active.phase === 'explain' ? 'clarify' : active.phase === 'clarify' ? 'transfer' : 'review';
      next.session.status = 'READY'; this.bump(next); await this.cas(row, next);
    } catch (error) {
      const row = await this.load(stored.session.id, access), next = decode(row), active = next.session.turns.find(turn => turn.id === turnId);
      if (!active || active.status !== 'RUNNING' || next.session.status !== 'RUNNING') return;
      const known = ['TIMEOUT', 'CANCELLED', 'TEACHBACK_INVALID_RESPONSE', 'TEACHBACK_STALE_SOURCE', 'NOT_CONFIGURED', 'NATIVE_MODEL_FAILED'];
      const code = error instanceof AIError && known.includes(error.code) ? error.code : 'TEACHBACK_MODEL_FAILED';
      active.status = code === 'CANCELLED' ? 'CANCELLED' : 'FAILED';
      active.error = { code, message: code === 'TEACHBACK_STALE_SOURCE' ? '讲义已改变，旧档案可回看，请建立新档案' : '星芽这次未能完成回应，原讲解已保留，可重新发送' };
      active.completedAt = new Date().toISOString(); next.session.status = 'READY'; this.bump(next); await this.cas(row, next);
    } finally { if (timer) clearTimeout(timer); controllers.delete(turnId); }
  }

  async action(id: string, kind: 'cancel' | 'round', raw: unknown, access: TeachbackAccess): Promise<TeachbackSessionResponse> {
    const input = teachbackActionInput.parse(raw), row = await this.load(id, access), stored = decode(row);
    if (stored.actions[input.clientRequestId]) { if (stored.actions[input.clientRequestId] !== kind) throw conflict(); return { session: await this.present(stored, access) }; }
    if (stored.requestHashes[input.clientRequestId] || stored.session.version !== input.expectedVersion) throw conflict();
    if (kind === 'cancel') {
      const active = stored.session.turns.find(turn => turn.status === 'RUNNING');
      if (!active || stored.session.status !== 'RUNNING') throw conflict();
      active.status = 'CANCELLED'; active.completedAt = new Date().toISOString(); active.error = { code: 'CANCELLED', message: '已停止等待，原讲解已保留' };
      stored.session.status = 'READY';
    } else {
      if ((await this.present(stored, access)).sourceStatus === 'STALE') throw new AIError('TEACHBACK_STALE_SOURCE', '讲义已改变，旧档案可回看，请建立新档案', 409);
      if (stored.session.status !== 'READY' || stored.session.phase !== 'review') throw conflict();
      if (stored.session.round >= TEACHBACK_MAX_ROUNDS) throw new AIError('TEACHBACK_LIMIT', '本档案已完成三轮回看，可另建档案继续教星芽', 409);
      stored.session.round++; stored.session.phase = 'explain';
    }
    stored.actions[input.clientRequestId] = kind; this.bump(stored);
    if (!await this.cas(row, stored)) throw conflict();
    if (kind === 'cancel') { const last = stored.session.turns[stored.session.turns.length - 1]; if (last) controllers.get(last.id)?.abort(); }
    return { session: await this.present(stored, access) };
  }
}
