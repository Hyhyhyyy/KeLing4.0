import { enabled, taskContext } from '../agentarts/capabilities';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { PrismaClient,Prisma } from '@prisma/client';
import { mutateOwnedTask } from '../services/taskMutations';
import { z } from 'zod';
import { TEACHBACK_MAX_ROUNDS, TEACHBACK_MAX_TEXT, validatePlanetDraft, PLANET_NOTE_TYPE } from '@keling/shared';
import type { PlanetDraft, TeachbackSession, TeachbackSessionResponse, TeachbackTurn } from '@keling/shared';
import { AIError } from '../ai/catalog';
import { nativeAiBridge } from '../ai/native';
import { requireJwtSecret } from '../config/security';
import { retainBackground, RetainBackground } from '../services/background';
import { getPlanet } from './planets';
import { currentLearningNode,nodeFingerprint,recordNodeMastery } from './nodeMastery';
import type { LearningNodeContent } from '@keling/shared';
import { generateTeachback, TeachbackContext, TeachbackGenerator, validateTeachbackOutput, TeachbackValidationError, TeachbackValidationDiagnostic } from './teachbackModel';
import { TeachbackAttachmentService, teachbackAttachmentSelections } from './teachbackAttachments';

const MODE = 'LEARNING_PLANET_TEACHBACK';
const REQUEST_MS = 150_000;
const MAX_ATTEMPTS = 27;
const hash = (value: unknown) => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');
const requestId = z.string().min(8).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9_-]+$/).refine(value => !['constructor', 'prototype', '__proto__'].includes(value));
const identifier = z.string().min(1).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/);
const nodeInput=z.object({id:identifier,name:z.string().trim().min(1).max(180),description:z.string().max(20000),parentIds:z.array(identifier).max(500)}).strict();
export const teachbackStartInput = z.object({ planetId:identifier.optional(),courseId:identifier.optional(),nodeId:identifier.optional(),node:nodeInput.optional(), preview:z.object({draft:z.unknown(),draftToken:z.string().min(1).max(3000)}).strict().optional(),regionId:identifier.optional(),clientRequestId:requestId }).strict().refine(value=>value.preview?!value.planetId:Number(!!value.planetId)+Number(!!value.courseId)===1).refine(value=>!!value.nodeId||!!value.node||!!value.regionId);

export const teachbackTurnInput = z.object({ clientRequestId: requestId, expectedVersion: z.number().int().min(1), text: z.string().trim().min(1).max(TEACHBACK_MAX_TEXT), usedNotes: z.boolean(), attachments: teachbackAttachmentSelections.optional() }).strict();
export const teachbackActionInput = z.object({ clientRequestId: requestId, expectedVersion: z.number().int().min(1) }).strict();
export type TeachbackAccess = { userId?: string; token?: string };
type Stored = { schema: 1; session: TeachbackSession; context: TeachbackContext; origin: 'saved' | 'preview' | 'course'; startHash: string; requestHashes: Record<string, string>; actions: Record<string, string>; validationFailures?:Record<string,TeachbackValidationDiagnostic> };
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

function teachingNodeSnapshot(course:{id:string;name:string},node:LearningNodeContent,draft?:PlanetDraft,regionId?:string){
  if(!node.description.trim())throw new AIError('TEACHBACK_NODE_CONTENT_REQUIRED','请先为这个知识点补充内容或可靠依据，再教星芽',409);
  const region=draft?.regions.find(value=>value.id===regionId),sources=draft?.research?.sources||[];
  const context:TeachbackContext={level:draft?.level||'自选基础',goal:draft?.goal||'理解并迁移当前知识点',...(draft?.meaningAnalysis?{meaning:draft.meaningAnalysis}:{})};
  const planetLessons=draft?.regions.map(value=>`${value.title}\n${value.lesson}`).join('\n\n');
  const snapshot={...node,courseId:course.id,fingerprint:nodeFingerprint(node)},lesson=region?.lesson||planetLessons||node.description,objectives=[node.name];
  const value={subject:course.name,regionTitle:node.name,context,lesson,objectives,sources,node:snapshot};
  return {subject:course.name,regionTitle:node.name,regionId:region?.id||'node_'+node.id,context,source:{fingerprint:hash(value),savedAt:new Date().toISOString(),lesson,objectives,sources,node:snapshot}};
}

function decode(row: Row): Stored {
  try {
    const stored = JSON.parse(row.result) as Stored;
    if (stored.schema !== 1 || stored.session.id !== row.id || !Array.isArray(stored.session.turns) || stored.session.turns.length > MAX_ATTEMPTS) throw new Error();
    return stored;
  } catch { throw new AIError('TEACHBACK_RECORD_INVALID', '教学档案格式异常，请保留页面并联系维护者', 409); }
}

export class TeachbackService {
  readonly attachments: TeachbackAttachmentService;
  constructor(private db: PrismaClient, private generate: TeachbackGenerator = generateTeachback, private retain: RetainBackground = retainBackground) {
    this.attachments = new TeachbackAttachmentService(db, async (id, access, write) => {
      const row=await this.load(id,access);
      if(write&&(await this.present(decode(row),access)).sourceStatus==='STALE')throw new AIError('TEACHBACK_STALE_SOURCE','知识点或讲义已改变，请在新档案中添加附件',409);
      return {owner:row.userId};
    },retain);
  }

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
  private async cas(row: Row, stored: Stored, expiresAt?: Date, db:PrismaClient|Prisma.TransactionClient=this.db) {
    const result = JSON.stringify(stored);
    if (result.length > 450_000) throw new AIError('TEACHBACK_LIMIT', '本档案已达到保存范围，请另开新一轮教学档案', 409);
    const changed = await db.agentRun.updateMany({ where: { id: row.id, mode: MODE, userId: row.userId, result: row.result, status: row.status }, data: { result, status: stored.session.status, ...(expiresAt ? { expiresAt } : {}) } });
    return changed.count === 1;
  }

  private async present(stored: Stored, access: TeachbackAccess, db:PrismaClient|Prisma.TransactionClient=this.db): Promise<TeachbackSession> {
    const session = structuredClone(stored.session);
    if (stored.origin === 'preview') { session.sourceStatus = 'SNAPSHOT'; return session; }
    if (!access.userId) throw notFound();
    try {
      if(session.source.node&&session.courseId){
        const current=await currentLearningNode(db,access.userId,session.courseId,session.source.node.id);
        const draft=session.planetId!==session.courseId?(await getPlanet(db as PrismaClient,access.userId,session.planetId)).draft:undefined;
        session.sourceStatus=teachingNodeSnapshot(current.course,current.node,draft,session.regionId).source.fingerprint===session.source.fingerprint?'CURRENT':'STALE';
      }else{
        const planet=await getPlanet(db as PrismaClient,access.userId,session.planetId);
        session.sourceStatus=teachbackSnapshot(planet.draft,session.regionId).source.fingerprint===session.source.fingerprint?'CURRENT':'STALE';
      }
    } catch (error) {
      if (error instanceof AIError && ['NOT_FOUND', 'INVALID_PLANET_RECORD','TEACHBACK_NODE_CONTENT_REQUIRED'].includes(error.code) || (error as { status?: number })?.status === 404) session.sourceStatus = 'STALE';
      else throw error;
    }
    return session;
  }

  async create(raw: unknown, access: TeachbackAccess): Promise<TeachbackSessionResponse> {
    const input = teachbackStartInput.parse(raw);
    let draft:PlanetDraft|undefined,origin:Stored['origin'],token='',courseId='',node:LearningNodeContent|undefined,courseName='';
    if(input.preview){
      try{
        draft=validatePlanetDraft(input.preview.draft);
        const claims=jwt.verify(input.preview.draftToken,requireJwtSecret(),{algorithms:['HS256'],audience:'keling-planet-draft',issuer:'keling-server'}) as {hash:string;owner:string|null};
        if(claims.hash!==hash(draft)||claims.owner&&claims.owner!==access.userId)throw new Error();
      }catch{throw new AIError('DRAFT_EXPIRED','预览签名已失效、内容被修改或属于其他账号，请重新生成预览',409);}
      origin='preview';courseId=input.courseId||draft.id;courseName=draft.subject;node=input.node;
      if(input.nodeId&&node?.id!==input.nodeId)throw new AIError('VALIDATION','请选择当前本机图谱知识点',400);
      if(!access.userId)token=createHmac('sha256',requireJwtSecret()).update('teachback|'+input.clientRequestId+'|'+input.preview.draftToken).digest('hex');
    }else{
      if(!access.userId)throw new AIError('AUTH_REQUIRED','请登录后为已保存课程建立教学档案',401);
      if(input.node)throw new AIError('VALIDATION','已保存课程的知识点必须从服务端读取',400);
      if(input.planetId){const planet=await getPlanet(this.db,access.userId,input.planetId);draft=planet.draft;courseId=planet.courseId;origin='saved';}
      else{courseId=input.courseId!;origin='course';
        const notes=await this.db.note.findMany({where:{userId:access.userId,sourceType:PLANET_NOTE_TYPE},select:{id:true,content:true}});
        for(const note of notes){let found=false;try{found=JSON.parse(note.content).record?.courseId===courseId;}catch{}if(found){draft=(await getPlanet(this.db,access.userId,note.id)).draft;break;}}
      }
      const course=await this.db.course.findFirst({where:{id:courseId,userId:access.userId,isArchived:false}});if(!course)throw notFound();courseName=course.name;
      if(input.nodeId)node=(await currentLearningNode(this.db,access.userId,courseId,input.nodeId)).node;
      else if(!draft||!input.regionId)throw new AIError('VALIDATION','请选择当前知识星图中的知识点',400);
    }
    const snapshot=node?teachingNodeSnapshot({id:courseId,name:courseName},node,draft,input.regionId):teachbackSnapshot(draft!,input.regionId!);
    const selectedRegionId='regionId'in snapshot?String(snapshot.regionId):input.regionId!;
    const planetId=draft?.id||courseId;
    const userId = access.userId ? sessionOwner(access.userId) : 'teachback:guest:' + hash(token);
    const id = 'tb_' + hash(userId + '|' + input.clientRequestId).slice(0, 40);
    const startHash = hash({ planetId,courseId,nodeId:node?.id, regionId: selectedRegionId, fingerprint: snapshot.source.fingerprint, origin });
    const old = await this.db.agentRun.findFirst({ where: { id, mode: MODE, userId } });
    if (old) {
      const stored = decode(old); if (stored.startHash !== startHash) throw conflict();
      return { session: await this.present(stored, access), ...(token ? { sessionToken: token } : {}) };
    }
    const now = new Date().toISOString();
    const session: TeachbackSession = { id, planetId,courseId,...(node?{nodeId:node.id}:{}), regionId:selectedRegionId, subject: snapshot.subject, regionTitle: snapshot.regionTitle, version: 1, round: 1, phase: 'explain', status: 'READY', sourceStatus: origin === 'preview' ? 'SNAPSHOT' : 'CURRENT', source: snapshot.source, turns: [], createdAt: now, updatedAt: now, maxRounds: TEACHBACK_MAX_ROUNDS };
    const stored: Stored = { schema: 1, session, context: snapshot.context, origin, startHash, requestHashes: {}, actions: {} };
    try {
      await this.db.agentRun.create({ data: { id, userId, courseId, goal: '教星芽：' + snapshot.subject, mode: MODE, startDate: '', examDate: '', dailyMinutes: 0, status: 'READY', result: JSON.stringify(stored), toolTokenHash: token ? hash(token) : '', expiresAt: new Date(Date.now() + 86400_000) } });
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
    const input=z.object({planetId:identifier.optional(),courseId:identifier.optional(),regionId:identifier.optional(),nodeId:identifier.optional()}).strict().refine(value=>!!value.planetId||!!value.courseId).parse(raw);
    const rows=await this.db.agentRun.findMany({where:{mode:MODE,userId:sessionOwner(access.userId)},orderBy:{updatedAt:'desc'},take:100});
    const sessions:TeachbackSession[]=[];
    for(const row of rows){const session=decode(row).session;
      if(input.planetId&&session.planetId!==input.planetId||input.courseId&&session.courseId!==input.courseId||input.regionId&&session.regionId!==input.regionId||input.nodeId&&session.nodeId!==input.nodeId)continue;
      sessions.push((await this.get(row.id,access)).session);if(sessions.length===30)break;
    }
    return { sessions };
  }

  async turn(id: string, raw: unknown, access: TeachbackAccess): Promise<TeachbackSessionResponse> {
    const input = teachbackTurnInput.parse(raw), row = await this.load(id, access), stored = decode(row);
    const requestHash = hash({ text: input.text, usedNotes: input.usedNotes, ...(input.attachments?.length?{attachments:input.attachments}:{}) });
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
    const attachments=await this.attachments.freeze(id,input.attachments||[],access);
    const turn: TeachbackTurn = { id: randomUUID(), requestId: input.clientRequestId, round: stored.session.round, phase: stored.session.phase, studentText: input.text, usedNotes: input.usedNotes||attachments.length>0, ...(attachments.length?{attachments}:{}), status: 'RUNNING', createdAt: new Date().toISOString() };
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
      if (this.generate === generateTeachback && (enabled('teach') ? !access.userId && process.env.AGENTARTS_TEACH_PUBLIC!=='true' : !bridge || !access.userId && !bridge.publicEnabled)) throw new AIError('NOT_CONFIGURED', '当前公共模型尚未开放教学回应', 503);
      const raw = await Promise.race([taskContext.run(turnId,()=>this.generate(input, controller.signal)), new Promise<never>((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(new AIError('TIMEOUT', '教学回应超时')); }, REQUEST_MS); })]);
      const assistant = validateTeachbackOutput(raw, input);
      const row = await this.load(stored.session.id, access), next = decode(row), active = next.session.turns.find(turn => turn.id === turnId);
      if (controller.signal.aborted || !active || active.status !== 'RUNNING' || next.session.status !== 'RUNNING') return;
      if ((await this.present(next, access)).sourceStatus === 'STALE') throw new AIError('TEACHBACK_STALE_SOURCE', '讲义已改变');
      active.assistant = assistant; active.status = 'SUCCEEDED'; active.completedAt = new Date().toISOString();
      next.session.phase = active.phase === 'explain' ? 'clarify' : active.phase === 'clarify' ? 'transfer' : 'review';
      next.session.status = 'READY'; this.bump(next);
      if(access.userId&&next.origin!=='preview'&&next.session.source.node){
        await mutateOwnedTask(this.db,access.userId,async tx=>{
          if((await this.present(next,access,tx)).sourceStatus==='STALE')throw new AIError('TEACHBACK_STALE_SOURCE','知识点内容已改变',409);
          if(await this.cas(row,next,undefined,tx)&&active.phase==='transfer')await recordNodeMastery(tx,access.userId!,next.session,active);
        });
      }else await this.cas(row,next);
    } catch (error) {
      const row = await this.load(stored.session.id, access), next = decode(row), active = next.session.turns.find(turn => turn.id === turnId);
      if (!active || active.status !== 'RUNNING' || next.session.status !== 'RUNNING') return;
      const known = ['TIMEOUT', 'CANCELLED', 'TEACHBACK_INVALID_RESPONSE', 'TEACHBACK_STALE_SOURCE', 'NOT_CONFIGURED', 'NATIVE_MODEL_FAILED'];
      const code = error instanceof AIError && known.includes(error.code) ? error.code : 'TEACHBACK_MODEL_FAILED';
      active.status = code === 'CANCELLED' ? 'CANCELLED' : 'FAILED';
      if(error instanceof TeachbackValidationError){
        (next.validationFailures??={})[turnId]=error.diagnostic;
        console.warn({event:'TEACHBACK_RESPONSE_REJECTED',sessionId:next.session.id,turnId,...error.diagnostic});
      }
      active.error = { code, message: error instanceof TeachbackValidationError ? error.message : code === 'TEACHBACK_STALE_SOURCE' ? '讲义已改变，旧档案可回看，请建立新档案' : '星芽这次未能完成回应，原讲解已保留，可重新发送' };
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
