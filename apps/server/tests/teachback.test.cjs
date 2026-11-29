const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID, createHash } = require('node:crypto');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { validatePlanetDraft, emptyPlanetProgress, PLANET_NOTE_TYPE } = require('@keling/shared');
const { TeachbackService, teachbackSnapshot } = require('../src/learning/teachback');
const { teachbackMessages, validateTeachbackOutput, generateTeachback } = require('../src/learning/teachbackModel');
const { registerNativeAiBridge } = require('../src/ai/native');
const { AIError } = require('../src/ai/catalog');
if (process.env.NODE_ENV !== 'test' || !/^file:.*keling-tests-/.test(process.env.DATABASE_URL || '')) throw new Error('Use disposable SQLite runner');

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
function draft(subject = '分数') {
  return validatePlanetDraft({ id: randomUUID(), subject, level: '入门', goal: '说明关系与适用边界', title: '合成教学星球', story: '测试数据，不是真实模型证据', planetStyleIndex: 1, reviewStatus: 'UNREVIEWED', generatedBy: { providerId: 'test', model: 'synthetic', at: new Date().toISOString() }, research: { status: 'grounded', intent: '合同测试语境', sources: [{ id: 's1', title: '合成材料', url: 'https://example.org/synthetic', snippet: '把一个整体平均分成若干份，分数表示其中的一份或几份。' }], searchedAt: new Date().toISOString(), queries: ['合成测试'] }, regions: [1, 2, 3].map(i => ({ id: 'r' + i, title: '区域' + i, description: '合成内容', prerequisiteIds: [], estimatedMinutes: 10, lesson: '把一个整体平均分成若干份，分数表示其中的一份或几份。讨论时须明确整体与平均分。', objectives: ['讲清整体与平均分'], sourceIds: ['s1'], questions: [{ id: 'q' + i, prompt: 'HIDDEN_FUTURE_QUESTION_' + i, options: ['甲', '乙', '丙', '丁'], answerIndex: 2, explanation: 'HIDDEN_ANSWER_SECRET_' + i, sourceIds: ['s1'] }] })) });
}
function feedback(input) {
  const turn = input.session.turns.find(turn => turn.id === input.turnId), evidence = [{ kind: 'student', id: turn.id, quote: turn.studentText.slice(0, 12) }];
  return { reflection: '我听到你在解释整体和平均分，但适用边界还需要你教我。', question: turn.phase === 'transfer' ? '' : turn.phase === 'clarify' ? '请先纠正我的复述，再教我如何对不同大小的整体说明同一个分数？' : '你说的平均分为什么重要？', focus: turn.phase === 'transfer' ? 'transfer' : 'reasoning', sourceIds: [], evidence, ...(turn.phase === 'transfer' ? { review: { explained: [{ text: '学生给出了自己的解释。', evidence }], needsClarification: [{ text: '仍可补教整体不同时的边界。', evidence }], transfer: [{ text: '已记录迁移讲解，不能据此认证掌握。', evidence }], nextStep: '用不同大小的整体再教一次。' } } : {}) };
}
async function fixture(fn) {
  const db = new PrismaClient(), userId = randomUUID(), other = randomUUID(), planet = draft();
  try {
    for (const id of [userId, other]) await db.user.create({ data: { id, email: id + '@teachback.test', passwordHash: 'synthetic' } });
    const course = await db.course.create({ data: { userId, name: '合成课', code: 'TEST', teacher: '测试' } });
    const at = new Date().toISOString(), record = { id: planet.id, courseId: course.id, draft: planet, progress: emptyPlanetProgress(), createdAt: at, updatedAt: at };
    await db.note.create({ data: { id: planet.id, userId, title: planet.title, content: JSON.stringify({ version: 1, record, confirmRequestId: randomUUID(), answerRequests: {} }), sourceType: PLANET_NOTE_TYPE } });
    const retained = []; const retain = promise => retained.push(promise);
    const service = new TeachbackService(db, async input => feedback(input), retain);
    const create = () => service.create({ planetId: planet.id, regionId: 'r1', clientRequestId: randomUUID() }, { userId });
    const drain = async () => { while (retained.length) await retained.shift(); };
    const mutate = async edit => { const note = await db.note.findUnique({ where: { id: planet.id } }); const stored = JSON.parse(note.content); edit(stored.record); await db.note.update({ where: { id: planet.id }, data: { content: JSON.stringify(stored) } }); };
    await fn({ db, userId, other, planet, course, service, retain, drain, create, mutate });
    await drain();
  } finally { registerNativeAiBridge(undefined); await db.agentRun.deleteMany({ where: { courseId: planet.id, mode: 'LEARNING_PLANET_TEACHBACK' } }); await db.user.deleteMany({ where: { id: { in: [userId, other] } } }); await db.$disconnect(); }
}
async function submit(f, session, text = '我把一个整体平均分成四份，取其中一份。', usedNotes = false) {
  await f.service.turn(session.id, { clientRequestId: randomUUID(), expectedVersion: session.version, text, usedNotes }, { userId: f.userId });
  await f.drain(); return (await f.service.get(session.id, { userId: f.userId })).session;
}

test('teachback isolates its context from questions, answers, progress and unrelated regions across subjects', () => {
  for (const subject of ['分数', '奶龙学', '历史叙事', '经济学']) {
    const data = draft(subject), snap = teachbackSnapshot(data, 'r1');
    const session = { id: 'session', planetId: data.id, regionId: 'r1', subject, regionTitle: '区域一', source: snap.source, turns: [{ id: 'turn1', round: 1, phase: 'explain', studentText: '这是我对材料的解释', usedNotes: true, status: 'RUNNING' }] };
    const body = teachbackMessages({ session, context: snap.context, turnId: 'turn1' })[1].content;
    assert.ok(body.includes(subject)); assert.ok(body.includes('这是我对材料的解释'));
    for (const forbidden of ['HIDDEN_', 'answerIndex', 'questions', 'progress', 'masteryLevel']) assert.ok(!body.includes(forbidden), forbidden);
    assert.equal(JSON.parse(body).region.id, 'r1');
  }
});

test('course node teaching retains the associated planet lessons and sources without sending its questions', () => fixture(async f => {
  const node=await f.db.knowledgeNode.create({data:{courseId:f.course.id,name:'整体与平均分',description:'讨论分数时须明确整体。'}});
  const {session}=await f.service.create({courseId:f.course.id,nodeId:node.id,clientRequestId:randomUUID()},{userId:f.userId});
  assert.equal(session.planetId,f.planet.id);
  assert.equal(session.source.node.id,node.id);
  assert.deepEqual(session.source.sources,f.planet.research.sources);
  for(const region of f.planet.regions){assert.ok(session.source.lesson.includes(region.title));assert.ok(session.source.lesson.includes(region.lesson));}
  const serialized=JSON.stringify(session.source);
  for(const forbidden of ['HIDDEN_','answerIndex','questions','progress'])assert.ok(!serialized.includes(forbidden),forbidden);
  assert.equal((await f.service.get(session.id,{userId:f.userId})).session.sourceStatus,'CURRENT');
  await f.mutate(record=>{record.draft.regions[1].lesson+=' 新增一条实质讲义说明。';});
  assert.equal((await f.service.get(session.id,{userId:f.userId})).session.sourceStatus,'STALE');
}));

test('three teaching inputs produce an archive with unresolved observations and never change planet scoring', () => fixture(async f => {
  const before = await f.db.note.findUnique({ where: { id: f.planet.id } }), courseBefore = await f.db.course.findUnique({ where: { id: f.course.id } }), notesBefore = await f.db.note.count({ where: { userId: f.userId } });
  let { session } = await f.create();
  assert.equal(session.phase, 'explain'); assert.equal(session.version, 1);
  session = await submit(f, session); assert.equal(session.phase, 'clarify');
  session = await submit(f, session, '平均分保证每份相同，我参考了讲义。', true); assert.equal(session.phase, 'transfer'); assert.equal(session.turns[1].usedNotes, true);
  session = await submit(f, session, '你的复述还要说明整体大小，新情境里不同整体的一半不一定同样多。');
  assert.equal(session.phase, 'review'); assert.equal(session.turns.length, 3); assert.ok(session.turns[2].assistant.review.needsClarification.length);
  assert.deepEqual(await f.db.note.findUnique({ where: { id: f.planet.id } }), before);
  assert.deepEqual(await f.db.course.findUnique({ where: { id: f.course.id } }), courseBefore);
  assert.equal(await f.db.note.count({ where: { userId: f.userId } }), notesBefore);
  assert.equal(await f.db.aiSession.count({ where: { userId: f.userId } }), 0);
}));

test('teaching session create, turn and actions are idempotent; conflicting reuse is rejected', () => fixture(async f => {
  const request = { planetId: f.planet.id, regionId: 'r1', clientRequestId: randomUUID() };
  const a = await f.service.create(request, { userId: f.userId }), b = await f.service.create(request, { userId: f.userId }); assert.equal(a.session.id, b.session.id);
  const input = { clientRequestId: randomUUID(), expectedVersion: a.session.version, text: '我的解释是把整体平均分。', usedNotes: false };
  await f.service.turn(a.session.id, input, { userId: f.userId }); await f.drain();
  const repeated = await f.service.turn(a.session.id, input, { userId: f.userId }); assert.equal(repeated.session.turns.length, 1);
  await assert.rejects(() => f.service.turn(a.session.id, { ...input, text: '不同文本' }, { userId: f.userId }), e => e.code === 'TEACHBACK_CONFLICT');
  await assert.rejects(() => f.service.turn(a.session.id, { ...input, clientRequestId: randomUUID() }, { userId: f.userId }), e => e.code === 'TEACHBACK_CONFLICT');
}));

test('two devices cannot advance the same teaching version concurrently', () => fixture(async f => {
  let resolve; let calls = 0;
  const service = new TeachbackService(f.db, input => { calls++; return new Promise(done => { resolve = () => done(feedback(input)); }); }, f.retain);
  const { session } = await f.create(); const input = { expectedVersion: 1, text: '我先解释平均分。', usedNotes: false };
  const outcomes = await Promise.allSettled([service.turn(session.id, { ...input, clientRequestId: randomUUID() }, { userId: f.userId }), service.turn(session.id, { ...input, clientRequestId: randomUUID() }, { userId: f.userId })]);
  assert.equal(outcomes.filter(v => v.status === 'fulfilled').length, 1); assert.equal(calls, 1);
  resolve(); await f.drain(); assert.equal((await service.get(session.id, { userId: f.userId })).session.turns.length, 1);
}));

test('cancel retains original words, is idempotent and prevents a late model response from advancing', () => fixture(async f => {
  let release;
  const service = new TeachbackService(f.db, input => new Promise(resolve => { release = () => resolve(feedback(input)); }), f.retain);
  const { session } = await f.create();
  const started = await service.turn(session.id, { clientRequestId: randomUUID(), expectedVersion: 1, text: '取消前写下的完整讲解', usedNotes: true }, { userId: f.userId });
  const request = { clientRequestId: randomUUID(), expectedVersion: started.session.version };
  const cancelled = await service.action(session.id, 'cancel', request, { userId: f.userId });
  assert.equal(cancelled.session.turns[0].status, 'CANCELLED'); assert.equal(cancelled.session.phase, 'explain');
  assert.equal((await service.action(session.id, 'cancel', request, { userId: f.userId })).session.version, cancelled.session.version);
  release(); await f.drain(); const final = (await service.get(session.id, { userId: f.userId })).session;
  assert.equal(final.turns[0].studentText, '取消前写下的完整讲解'); assert.equal(final.turns[0].assistant, undefined); assert.equal(final.phase, 'explain');
}));

test('model failure and invalid citations preserve the explanation and require explicit retry without phase advance', () => fixture(async f => {
  const service = new TeachbackService(f.db, async input => ({ ...feedback(input), evidence: [{ kind: 'student', id: input.turnId, quote: '模型编造的学生说法' }] }), f.retain);
  const { session } = await f.create();
  const input = { clientRequestId: randomUUID(), expectedVersion: 1, text: '我的原始解释', usedNotes: false };
  await service.turn(session.id, input, { userId: f.userId }); await f.drain();
  const failed = (await service.get(session.id, { userId: f.userId })).session;
  assert.equal(failed.turns[0].status, 'FAILED'); assert.equal(failed.turns[0].error.code, 'TEACHBACK_INVALID_RESPONSE'); assert.equal(failed.phase, 'explain');
  assert.equal((await service.turn(session.id, input, { userId: f.userId })).session.turns.length, 1);
  const successful = await submit(f, failed, input.text); assert.equal(successful.turns.length, 2); assert.equal(successful.turns[0].status, 'FAILED'); assert.equal(successful.phase, 'clarify');
}));

test('untrusted model errors cannot leak their message into saved teaching records', () => fixture(async f => {
  const service = new TeachbackService(f.db, async () => { throw new AIError('UNKNOWN_PROVIDER_ERROR', 'secret-user-data-not-for-output'); }, f.retain);
  const { session } = await f.create(); await service.turn(session.id, { clientRequestId: randomUUID(), expectedVersion: 1, text: '保留我的讲解', usedNotes: false }, { userId: f.userId }); await f.drain();
  const result = await service.get(session.id, { userId: f.userId }); assert.ok(!JSON.stringify(result).includes('secret-user-data')); assert.equal(result.session.turns[0].error.code, 'TEACHBACK_MODEL_FAILED');
}));

test('an unavailable real bridge still retains the student explanation as a failed turn', () => fixture(async f => {
  registerNativeAiBridge(undefined);
  const service = new TeachbackService(f.db, undefined, f.retain), { session } = await f.create();
  await service.turn(session.id, { clientRequestId: randomUUID(), expectedVersion: 1, text: '即使服务未连接也要保存这段讲解', usedNotes: true }, { userId: f.userId }); await f.drain();
  const result = (await service.get(session.id, { userId: f.userId })).session;
  assert.equal(result.phase, 'explain'); assert.equal(result.turns[0].status, 'FAILED'); assert.equal(result.turns[0].error.code, 'NOT_CONFIGURED'); assert.equal(result.turns[0].studentText, '即使服务未连接也要保存这段讲解');
}));

test('ownership applies to create/list/read/turn/cancel and account sessions cannot become guest sessions', () => fixture(async f => {
  const { session } = await f.create();
  await assert.rejects(() => f.service.create({ planetId: f.planet.id, regionId: 'r1', clientRequestId: randomUUID() }, { userId: f.other }), e => e.code === 'NOT_FOUND');
  assert.deepEqual((await f.service.list({ planetId: f.planet.id }, { userId: f.other })).sessions, []);
  for (const access of [{ userId: f.other }, {}, { token: 'a'.repeat(64) }]) {
    await assert.rejects(() => f.service.get(session.id, access), e => e.code === 'NOT_FOUND');
    await assert.rejects(() => f.service.turn(session.id, { clientRequestId: randomUUID(), expectedVersion: 1, text: '尝试越权', usedNotes: false }, access), e => e.code === 'NOT_FOUND');
    await assert.rejects(() => f.service.action(session.id, 'cancel', { clientRequestId: randomUUID(), expectedVersion: 1 }, access), e => e.code === 'NOT_FOUND');
  }
}));

test('signed preview guest access stores only a token hash, survives idempotent creation, and rejects forged ownership', () => fixture(async f => {
  const sign = (owner = null, expiresIn = '2h') => jwt.sign({ hash: digest(f.planet), owner }, process.env.JWT_SECRET, { algorithm: 'HS256', audience: 'keling-planet-draft', issuer: 'keling-server', expiresIn });
  const input = { preview: { draft: f.planet, draftToken: sign() }, regionId: 'r1', clientRequestId: randomUUID() };
  const created = await f.service.create(input, {}); assert.equal(created.session.sourceStatus, 'SNAPSHOT'); assert.equal(created.sessionToken.length, 64);
  assert.equal((await f.service.create(input, {})).sessionToken, created.sessionToken);
  const row = await f.db.agentRun.findUnique({ where: { id: created.session.id } }); assert.ok(!JSON.stringify(row).includes(created.sessionToken));
  assert.equal((await f.service.get(created.session.id, { token: created.sessionToken })).session.id, created.session.id);
  await assert.rejects(() => f.service.get(created.session.id, { userId: f.userId, token: created.sessionToken }), e => e.code === 'NOT_FOUND');
  await assert.rejects(() => f.service.get(created.session.id, { token: 'b'.repeat(64) }), e => e.code === 'NOT_FOUND');
  await assert.rejects(() => f.service.list({ planetId: f.planet.id }, {}), e => e.code === 'AUTH_REQUIRED');
  for (const preview of [{ draft: { ...f.planet, subject: '伪造主题' }, draftToken: sign() }, { draft: f.planet, draftToken: sign(f.userId) }, { draft: f.planet, draftToken: sign(null, '-1s') }]) await assert.rejects(() => f.service.create({ ...input, preview }, {}), e => e.code === 'DRAFT_EXPIRED');
}));

test('source updates make existing archives read-only while artwork and practice progress do not', () => fixture(async f => {
  const { session } = await f.create();
  await f.mutate(record => { record.progress.answers.q1 = { selectedIndex: 1, correct: false, attempts: 1, updatedAt: new Date().toISOString() }; record.draft.artwork = { status: 'fallback', prompt: '新图' }; });
  assert.equal((await f.service.get(session.id, { userId: f.userId })).session.sourceStatus, 'CURRENT');
  await f.mutate(record => { record.draft.regions[0].lesson += '新版本材料。'; });
  const old = (await f.service.get(session.id, { userId: f.userId })).session; assert.equal(old.sourceStatus, 'STALE'); assert.ok(!old.source.lesson.includes('新版本'));
  await assert.rejects(() => f.service.turn(session.id, { clientRequestId: randomUUID(), expectedVersion: 1, text: '继续旧讲解', usedNotes: false }, { userId: f.userId }), e => e.code === 'TEACHBACK_STALE_SOURCE');
}));

test('source change during a running response rejects the late result but preserves the student evidence', () => fixture(async f => {
  let release; const service = new TeachbackService(f.db, input => new Promise(resolve => { release = () => resolve(feedback(input)); }), f.retain);
  const { session } = await f.create(); await service.turn(session.id, { clientRequestId: randomUUID(), expectedVersion: 1, text: '旧材料下的讲解', usedNotes: false }, { userId: f.userId });
  await f.mutate(record => { record.draft.regions[0].objectives = ['新的教学目标']; }); release(); await f.drain();
  const result = (await service.get(session.id, { userId: f.userId })).session; assert.equal(result.sourceStatus, 'STALE'); assert.equal(result.phase, 'explain'); assert.equal(result.turns[0].error.code, 'TEACHBACK_STALE_SOURCE'); assert.equal(result.turns[0].assistant, undefined);
}));

test('expired running session can be recovered by a new service instance without accepting late completion', () => fixture(async f => {
  let release; const service = new TeachbackService(f.db, input => new Promise(resolve => { release = () => resolve(feedback(input)); }), f.retain);
  const { session } = await f.create(); await service.turn(session.id, { clientRequestId: randomUUID(), expectedVersion: 1, text: '超时前的讲解', usedNotes: false }, { userId: f.userId });
  await f.db.agentRun.update({ where: { id: session.id }, data: { expiresAt: new Date(0) } });
  const recovered = (await f.service.get(session.id, { userId: f.userId })).session; assert.equal(recovered.turns[0].error.code, 'TIMEOUT'); assert.equal(recovered.phase, 'explain'); release(); await f.drain(); assert.equal((await service.get(session.id, { userId: f.userId })).session.turns[0].status, 'FAILED');
}));

test('three rounds are bounded process archives, not mastery thresholds; a new archive remains available', () => fixture(async f => {
  let { session } = await f.create();
  for (let round = 1; round <= 3; round++) {
    for (let step = 0; step < 3; step++) session = await submit(f, session, '我还没讲清，只能先解释这一部分。');
    assert.equal(session.phase, 'review'); assert.equal(session.round, round); assert.ok(session.turns.at(-1).assistant.review.needsClarification.length);
    const action = { expectedVersion: session.version, clientRequestId: randomUUID() };
    if (round < 3) { const next = await f.service.action(session.id, 'round', action, { userId: f.userId }); assert.equal((await f.service.action(session.id, 'round', action, { userId: f.userId })).session.version, next.session.version); session = next.session; }
    else await assert.rejects(() => f.service.action(session.id, 'round', action, { userId: f.userId }), e => e.code === 'TEACHBACK_LIMIT');
  }
  assert.notEqual((await f.create()).session.id, session.id);
}));

test('feedback validates exact quotations, current student coverage, source allowlist and stage shape', () => {
  const data = draft(), snap = teachbackSnapshot(data, 'r1'), session = { regionId: 'r1', source: snap.source, turns: [{ id: 't1', phase: 'explain', studentText: '这是学生真正讲过的内容', status: 'RUNNING' }] }, input = { session, context: snap.context, turnId: 't1' }, good = feedback(input);
  assert.deepEqual(validateTeachbackOutput(good, input), good);
  for (const value of [{ ...good, sourceIds: ['fabricated'] }, { ...good, evidence: [{ kind: 'source', id: 's1', quote: '不存在的原文' }] }, { ...good, question: '为什么？还能怎样？' }, { ...good, evidence: [{ kind: 'lesson', id: 'r2', quote: snap.source.lesson.slice(0, 8) }] }, { ...good, mastery: 100 }]) assert.throws(() => validateTeachbackOutput(value, input), e => e.code === 'TEACHBACK_INVALID_RESPONSE');
  session.turns[0].phase = 'transfer'; const final = feedback(input); final.review.explained[0].evidence = [{ kind: 'student', id: 't1', quote: '伪造回看' }]; assert.throws(() => validateTeachbackOutput(final, input), e => e.code === 'TEACHBACK_INVALID_RESPONSE');
});

test('native bridge JSON failure never becomes a synthetic successful teaching response', async () => {
  registerNativeAiBridge({ providerId: 'miaoda', name: '妙搭公共模型', modelId: 'miaoda-chat', publicEnabled: true, complete: async () => ({ content: '不是JSON' }) });
  try { const p = draft(), snap = teachbackSnapshot(p, 'r1'); await assert.rejects(() => generateTeachback({ session: { subject: '分数', regionId: 'r1', regionTitle: '分数', source: snap.source, turns: [{ id: 't1', status: 'RUNNING', studentText: '解释', phase: 'explain' }] }, context: snap.context, turnId: 't1' }, new AbortController().signal), e => e.code === 'TEACHBACK_INVALID_RESPONSE' && e.diagnostic.reason === 'JSON_PARSE' && e.diagnostic.path === '$'); }
  finally { registerNativeAiBridge(undefined); }
});

test('teaching validation diagnostics distinguish fixed schema, reference and node-evidence failures without carrying model text', () => {
  const snap=teachbackSnapshot(draft(),'r1'),student='这是实际讲过的内容',secret='PRIVATE_SENTINEL_https://private.invalid/?key=secret';
  const session={regionId:'r1',source:snap.source,turns:[{id:'t1',phase:'explain',round:1,studentText:student,status:'RUNNING'}]},input={session,context:snap.context,turnId:'t1'},good=feedback(input);
  const rejected=(value,reason,path,issue)=>assert.throws(()=>validateTeachbackOutput(value,input),error=>{assert.equal(error.code,'TEACHBACK_INVALID_RESPONSE');assert.deepEqual(error.diagnostic,{stage:'teachback',reason,path,...(issue?{issue}:{})});assert.ok(!JSON.stringify(error).includes(secret));assert.ok(!error.message.includes(secret));return true;});
  rejected({...good,[secret]:secret},'SCHEMA_INVALID','$','unrecognized_keys');
  rejected({...good,evidence:[{kind:'student',id:'t1',quote:secret}]},'QUOTE_MISMATCH','$.evidence[0].quote');
  rejected({...good,evidence:[{kind:'student',id:secret,quote:student}]},'EVIDENCE_REFERENCE_INVALID','$.evidence[0].id');
  rejected({...good,evidence:[{kind:'lesson',id:'r1',quote:session.source.lesson.slice(0,10)}]},'CURRENT_STUDENT_EVIDENCE_MISSING','$.evidence');
  rejected({...good,sourceIds:[secret]},'SOURCE_REFERENCE_INVALID','$.sourceIds');
  rejected({...good,question:'为什么？还有呢？'},'MULTIPLE_QUESTIONS','$.question');
  rejected({...good,evidence:Array(11).fill(good.evidence[0])},'SCHEMA_INVALID','$.evidence','too_big');
  session.source.node={id:'n1',name:'当前概念',description:'当前节点提供的依据',courseId:'c1',fingerprint:'fixed-synthetic'};
  session.turns=[{id:'t0',phase:'explain',round:1,studentText:student,status:'SUCCEEDED'},{id:'tc',phase:'clarify',round:1,studentText:student,status:'SUCCEEDED'},{id:'t1',phase:'transfer',round:1,studentText:student,status:'RUNNING'}];
  const final={...feedback(input),review:{explained:[],needsClarification:[],transfer:[],nextStep:'继续核对边界'},nodeAssessment:{nodeId:'n1',verdict:'demonstrated',reason:'合成充分性夹具',criteria:['concept','reasoning','transfer'].map((kind,index)=>({kind,supported:true,reason:'仅用于验证约束',evidence:[{kind:'student',id:['t0','tc','t1'][index],quote:student},{kind:'node',id:'n1',quote:session.source.node.description}]}))}};
  assert.deepEqual(validateTeachbackOutput(final,input),final);
  rejected({...final,nodeAssessment:{...final.nodeAssessment,nodeId:'other'}},'NODE_TARGET_INVALID','$.nodeAssessment.nodeId');
  rejected({...final,review:{...final.review,needsClarification:[{text:'还有关键疑点',evidence:final.evidence}]}},'ASSESSMENT_CONFLICT','$.review.needsClarification');
  const missing=structuredClone(final);missing.nodeAssessment.criteria[1].evidence=[{kind:'student',id:'tc',quote:student}];rejected(missing,'CRITERION_GROUNDING_MISSING','$.nodeAssessment.criteria[1].evidence');
  const wrongPhase=structuredClone(final);wrongPhase.nodeAssessment.criteria[2].evidence[0].id='tc';rejected(wrongPhase,'ROUND_EVIDENCE_MISSING','$.nodeAssessment.criteria[2].evidence');
});

test('failed teaching stores only safe diagnostic fields internally and returns a fixed understandable reason', () => fixture(async f => {
  const secret='PRIVATE_MODEL_ONLY_https://private.invalid/?api_key=secret',logs=[],previousWarn=console.warn;
  const service=new TeachbackService(f.db,async input=>({...feedback(input),evidence:[{kind:'student',id:input.turnId,quote:secret}]}),f.retain);
  const {session}=await f.create();
  console.warn=(...args)=>logs.push(args);
  try{await service.turn(session.id,{clientRequestId:randomUUID(),expectedVersion:1,text:'学生的真实讲解应被正常保留',usedNotes:false},{userId:f.userId});await f.drain();}
  finally{console.warn=previousWarn;}
  const result=(await service.get(session.id,{userId:f.userId})).session,turn=result.turns[0],row=await f.db.agentRun.findUnique({where:{id:session.id}}),stored=JSON.parse(row.result);
  assert.equal(turn.status,'FAILED');assert.equal(result.phase,'explain');assert.equal(turn.studentText,'学生的真实讲解应被正常保留');
  assert.equal(turn.error.code,'TEACHBACK_INVALID_RESPONSE');assert.ok(turn.error.message.includes('引用与讲解或资料原文不一致'));assert.equal(turn.assistant,undefined);
  assert.deepEqual(stored.validationFailures[turn.id],{stage:'teachback',reason:'QUOTE_MISMATCH',path:'$.evidence[0].quote'});
  assert.equal(result.validationFailures,undefined);assert.ok(!JSON.stringify(result).includes(secret));assert.ok(!row.result.includes(secret));
  assert.equal(logs.length,1);assert.equal(logs[0][0].event,'TEACHBACK_RESPONSE_REJECTED');assert.ok(!JSON.stringify(logs).includes(secret));assert.ok(!JSON.stringify(logs).includes(turn.studentText));
}));

test('only the exact empty optional review placeholder is normalized before the full strict checks', () => {
  const p = draft(), snap = teachbackSnapshot(p, 'r1'), session = { regionId: 'r1', source: snap.source, turns: [{ id: 't1', phase: 'explain', studentText: '我还没讲清如何判断来源', status: 'RUNNING' }] }, input = { session, context: snap.context, turnId: 't1' }, good = feedback(input);
  const empty = { explained: [], needsClarification: [], transfer: [], nextStep: '' };
  assert.deepEqual(validateTeachbackOutput({ ...good, review: empty }, input), good);
  for (const review of [{ ...empty, unknown: true }, { ...empty, nextStep: '继续练习' }, { ...empty, explained: [{ text: '掌握了', evidence: good.evidence }] }, { explained: [], transfer: [], nextStep: '' }, { ...empty, nextStep: ' ' }]) assert.throws(() => validateTeachbackOutput({ ...good, review }, input), e => e.code === 'TEACHBACK_INVALID_RESPONSE');
  assert.throws(() => validateTeachbackOutput({ ...good, evidence: [{ kind: 'student', id: 't1', quote: '伪造' }], review: empty }, input), e => e.code === 'TEACHBACK_INVALID_RESPONSE');
  assert.ok(!('review' in JSON.parse(teachbackMessages(input)[1].content).outputShape));
  session.turns[0].phase = 'transfer'; assert.ok('review' in JSON.parse(teachbackMessages(input)[1].content).outputShape);
  assert.throws(() => validateTeachbackOutput({ ...good, question: '', review: empty }, input), e => e.code === 'TEACHBACK_INVALID_RESPONSE');
});
