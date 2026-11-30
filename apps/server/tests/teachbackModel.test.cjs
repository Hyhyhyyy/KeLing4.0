const { test } = require('node:test');
const assert = require('node:assert/strict');
const { registerNativeAiBridge } = require('../src/ai/native');
const { AIError } = require('../src/ai/catalog');
const { generateTeachback, validateTeachbackOutput, teachbackMessages } = require('../src/learning/teachbackModel');

function input(phase = 'explain') {
  const text = '目标若存在且尚未找到，就仍在闭区间内。';
  const phases = phase === 'transfer' ? ['explain', 'clarify', 'transfer'] : ['explain'];
  const turns = phases.map((value, index) => ({ id: 't' + index, phase: value, round: 1,
    status: index === phases.length - 1 ? 'RUNNING' : 'SUCCEEDED', studentText: text, usedNotes: true,
    attachments: [{ attachmentId: 'a1', name: '区间.md', format: 'MARKDOWN', contentHash: 'immutable', extraction: 'text',
      spans: [{ id: 'span1', text: 'mid小于目标时，左边界移到mid加一。', page: 1, textHash: 'span-hash', startUtf16: 0, endUtf16: 25 }] }],
  }));
  return { session: { subject: '二分查找', regionId: 'r1', regionTitle: '闭区间', source: {
    lesson: text, objectives: ['说明闭区间不变量'], sources: [{ id: 's1', snippet: text }],
    node: { id: 'n1', name: '闭区间不变量', description: text, fingerprint: 'node-fingerprint' },
  }, turns }, context: { level: '入门', goal: '解释边界移动' }, turnId: turns.at(-1).id };
}
function feedback(data) {
  const turn = data.session.turns.at(-1);
  const evidence = [{ kind: 'student', id: turn.id, quote: turn.studentText },
    ...(turn.attachments || []).map(file => ({ kind: 'attachment', id: file.spans[0].id, quote: file.spans[0].text }))];
  return { reflection: '我明白你正在说明目标留在区间内，但还需要理解如何移动边界。',
    question: turn.phase === 'transfer' ? '' : '左边界为什么能移到mid加一？', focus: 'reasoning', sourceIds: [], evidence,
    ...(turn.phase === 'transfer' ? {
      review: { explained: [{ text: '已给出不变量', evidence }], needsClarification: [{ text: '仍需解释边界移动依据', evidence }], transfer: [], nextStep: '补讲更新边界的理由。' },
      nodeAssessment: { nodeId: 'n1', verdict: 'needs_clarification', reason: '尚缺边界更新的理由。',
        criteria: ['concept', 'reasoning', 'transfer'].map(kind => ({ kind, supported: false, reason: '仍待补讲', evidence })) },
    } : {}),
  };
}
function demonstrated(data) {
  const result = feedback(data);
  result.review.needsClarification = [];
  result.nodeAssessment.verdict = 'demonstrated';
  result.nodeAssessment.criteria.forEach((criterion, index) => {
    criterion.supported = true;
    criterion.evidence = [{ kind: 'student', id: data.session.turns[index].id, quote: data.session.turns[index].studentText },
      { kind: 'node', id: 'n1', quote: data.session.source.node.description }];
  });
  return result;
}
async function bridge(run, callback) {
  const calls = [];
  registerNativeAiBridge({ providerId: 'miaoda', name: '妙搭公共模型', modelId: 'miaoda-chat', publicEnabled: true,
    complete: async request => { calls.push(request); return run(request, calls.length); } });
  try { await callback(calls); } finally { registerNativeAiBridge(undefined); }
}

test('valid teaching feedback uses one model call and keeps the actual assessment', async () => {
  const data = input('transfer'), answer = feedback(data);
  await bridge(async () => ({ content: JSON.stringify(answer) }), async calls => {
    assert.deepEqual(await generateTeachback(data, new AbortController().signal), answer);
    assert.equal(calls.length, 1);
  });
});

test('one multiple-question repair preserves original teaching and attachment snapshots', async () => {
  const data = input(), before = structuredClone(data), good = feedback(data), bad = { ...good, question: '为什么？还可以怎样？' };
  await bridge(async (_request, count) => ({ content: JSON.stringify(count === 1 ? bad : good) }), async calls => {
    assert.deepEqual(await generateTeachback(data, new AbortController().signal), good);
    assert.equal(calls.length, 2);
    assert.deepEqual(data, before);
    assert.deepEqual(calls[1].messages[1], calls[0].messages[1]);
    const repair = JSON.parse(calls[1].messages[2].content);
    assert.deepEqual(repair.validationFeedback, { stage: 'teachback', reason: 'MULTIPLE_QUESTIONS', path: '$.question' });
    assert.equal(repair.previousOutput, JSON.stringify(bad));
    assert.ok(calls[1].messages[0].content.includes('不得把needs_clarification或insufficient_evidence改为demonstrated'));
    assert.equal(calls[1].maxOutputTokens, calls[0].maxOutputTokens);
  });
});

test('malformed JSON and a mismatched attachment quote each permit only one fully validated repair', async () => {
  for (const first of ['{incomplete', null]) {
    const data = input(), good = feedback(data), bad = { ...good, evidence: [...good.evidence, { kind: 'attachment', id: 'span1', quote: '附件没有这句话' }] };
    await bridge(async (_request, count) => ({ content: count === 1 ? first || JSON.stringify(bad) : JSON.stringify(good) }), async calls => {
      assert.deepEqual(await generateTeachback(data, new AbortController().signal), good);
      assert.equal(calls.length, 2);
      assert.equal(JSON.parse(calls[1].messages[2].content).validationFeedback.reason, first ? 'JSON_PARSE' : 'QUOTE_MISMATCH');
    });
  }
});

test('an invalid repaired response is rejected with its safe reason after exactly two calls', async () => {
  const data = input(), bad = { ...feedback(data), question: '为什么？还能怎样？' };
  await bridge(async () => ({ content: JSON.stringify(bad) }), async calls => {
    await assert.rejects(() => generateTeachback(data, new AbortController().signal), error =>
      error.code === 'TEACHBACK_INVALID_RESPONSE' && error.diagnostic.reason === 'MULTIPLE_QUESTIONS');
    assert.equal(calls.length, 2);
  });
});

test('transport, provider and timeout errors do not start a repair request', async () => {
  for (const code of ['TIMEOUT', 'PROVIDER_LIMIT', 'NOT_CONFIGURED', 'NETWORK']) {
    await bridge(async () => { throw new AIError(code, 'synthetic safe failure'); }, async calls => {
      await assert.rejects(() => generateTeachback(input(), new AbortController().signal), error => error.code === code);
      assert.equal(calls.length, 1);
    });
  }
});

test('the original cancellation budget also aborts the repair and permits no further request', async () => {
  const data = input(), controller = new AbortController();
  await bridge(async (request, count) => {
    if (count === 1) return { content: JSON.stringify({ ...feedback(data), question: '为什么？还有呢？' }) };
    controller.abort();
    assert.equal(request.signal.aborted, true);
    return { content: JSON.stringify(feedback(data)) };
  }, async calls => {
    await assert.rejects(() => generateTeachback(data, controller.signal), error => error.code === 'CANCELLED');
    assert.equal(calls.length, 2);
    assert.ok(calls.every(call => call.signal.aborted));
  });
});

test('format repair cannot upgrade a negative node verdict, unsupported criterion, or unresolved observation', async () => {
  for (const upgrade of ['verdict', 'criterion', 'observation']) {
    const data = input('transfer'), good = feedback(data), bad = { ...good, evidence: [{ kind: 'student', id: data.turnId, quote: '不存在的引用' }] };
    const repaired = upgrade === 'verdict' ? demonstrated(data) : structuredClone(good);
    if (upgrade === 'criterion') repaired.nodeAssessment.criteria[0].supported = true;
    if (upgrade === 'observation') repaired.review.needsClarification = [];
    await bridge(async (_request, count) => ({ content: JSON.stringify(count === 1 ? bad : repaired) }), async calls => {
      await assert.rejects(() => generateTeachback(data, new AbortController().signal), error =>
        error.code === 'TEACHBACK_INVALID_RESPONSE' && error.diagnostic.reason === 'ASSESSMENT_CONFLICT');
      assert.equal(calls.length, 2);
    });
  }
});

test('a substantive mastery contradiction is not treated as a formatting retry', async () => {
  const data = input('transfer'), bad = feedback(data);
  bad.nodeAssessment.verdict = 'demonstrated';
  await bridge(async () => ({ content: JSON.stringify(bad) }), async calls => {
    await assert.rejects(() => generateTeachback(data, new AbortController().signal), error => error.diagnostic.reason === 'ASSESSMENT_CONFLICT');
    assert.equal(calls.length, 1);
  });
});

test('missing criterion grounding may be repaired once but attachment-only or fabricated grounding still cannot pass', async () => {
  const data=input('transfer'),good=demonstrated(data),bad=structuredClone(good);
  bad.nodeAssessment.criteria[0].evidence=bad.nodeAssessment.criteria[0].evidence.filter(e=>e.kind==='student');
  await bridge(async(_request,count)=>({content:JSON.stringify(count===1?bad:good)}),async calls=>{
    assert.deepEqual(await generateTeachback(data,new AbortController().signal),good);assert.equal(calls.length,2);
    assert.equal(JSON.parse(calls[1].messages[2].content).validationFeedback.reason,'CRITERION_GROUNDING_MISSING');
  });
  for(const fake of [{kind:'attachment',id:'span1',quote:data.session.turns[0].attachments[0].spans[0].text},{kind:'node',id:'n1',quote:'这句不在知识点中'}]){
    const repaired=structuredClone(bad);repaired.nodeAssessment.criteria[0].evidence.push(fake);
    await bridge(async(_request,count)=>({content:JSON.stringify(count===1?bad:repaired)}),async calls=>{
      await assert.rejects(()=>generateTeachback(data,new AbortController().signal),e=>e.code==='TEACHBACK_INVALID_RESPONSE');assert.equal(calls.length,2);
    });
  }
});

test('every current attachment needs its own exact selected-span quote in top-level evidence', () => {
  const data = input(), turn = data.session.turns.at(-1);
  turn.attachments.push({ ...structuredClone(turn.attachments[0]), attachmentId: 'a2', name: '走查表.md',
    spans: [{ ...turn.attachments[0].spans[0], id: 'span2', text: '第一次比较后，候选区间从零至四缩小到三至四。' }] });
  const good = feedback(data);
  assert.deepEqual(validateTeachbackOutput(good, data), good);
  for (const omitted of ['span1', 'span2']) {
    const missing = { ...good, evidence: good.evidence.filter(item => item.id !== omitted) };
    assert.throws(() => validateTeachbackOutput(missing, data), error =>
      error.diagnostic.reason === 'CURRENT_ATTACHMENT_EVIDENCE_MISSING' && error.diagnostic.path === '$.evidence');
  }
  const forged = structuredClone(good);
  forged.evidence[2].quote = '原文并未给出的事实';
  assert.throws(() => validateTeachbackOutput(forged, data), error => error.diagnostic.reason === 'QUOTE_MISMATCH');
  const shape = JSON.parse(teachbackMessages(data)[1].content).outputShape;
  assert.deepEqual(shape.evidence.filter(item => item.kind === 'attachment').map(item => item.id), ['span1', 'span2']);
});

test('missing round citations can be repaired once only from the actual complete current round', async () => {
  const data=input('transfer'), good=demonstrated(data), bad=structuredClone(good);
  bad.nodeAssessment.criteria[1].evidence[0]=structuredClone(good.nodeAssessment.criteria[2].evidence[0]);
  await bridge(async(_request,count)=>({content:JSON.stringify(count===1?bad:good)}),async calls=>{
    assert.deepEqual(await generateTeachback(data,new AbortController().signal),good);
    assert.equal(calls.length,2);
    assert.equal(JSON.parse(calls[1].messages[2].content).validationFeedback.reason,'ROUND_EVIDENCE_MISSING');
  });
  await bridge(async()=>({content:JSON.stringify(bad)}),async calls=>{
    await assert.rejects(()=>generateTeachback(data,new AbortController().signal),e=>e.diagnostic.reason==='ROUND_EVIDENCE_MISSING');
    assert.equal(calls.length,2);
  });
});

test('absent, failed or previous-round clarification cannot trigger a round-citation repair', async () => {
  for(const absent of ['missing','failed','old']){
    const data=input('transfer'),bad=demonstrated(data);
    // Quote only the current turn, so the missing phase is the actual rejection.
    for(const criterion of bad.nodeAssessment.criteria)criterion.evidence[0]=structuredClone(bad.nodeAssessment.criteria[2].evidence[0]);
    if(absent==='missing')data.session.turns.splice(1,1);
    else if(absent==='failed')data.session.turns[1].status='FAILED';
    else data.session.turns[1].round=0;
    await bridge(async()=>({content:JSON.stringify(bad)}),async calls=>{
      await assert.rejects(()=>generateTeachback(data,new AbortController().signal),e=>e.diagnostic.reason==='ROUND_EVIDENCE_MISSING');
      assert.equal(calls.length,1);
    });
  }
});

test('an earlier turn attachment or a review-only quote cannot stand in for current file coverage', () => {
  const data = input('transfer'), turn = data.session.turns.at(-1);
  turn.attachments = [{ ...structuredClone(turn.attachments[0]), attachmentId: 'current-file',
    spans: [{ ...turn.attachments[0].spans[0], id: 'current-span', text: '本次新表格列出了右边界移动的过程。' }] }];
  const good = feedback(data), current = good.evidence.find(item => item.kind === 'attachment');
  const wrong = structuredClone(good);
  wrong.evidence = [wrong.evidence[0], { kind: 'attachment', id: 'span1', quote: data.session.turns[0].attachments[0].spans[0].text }];
  // The earlier quote is real and in the same round, but does not cover this turn's new file.
  assert.throws(() => validateTeachbackOutput(wrong, data), error => error.diagnostic.reason === 'CURRENT_ATTACHMENT_EVIDENCE_MISSING');
  wrong.review.explained[0].evidence.push(current);
  assert.throws(() => validateTeachbackOutput(wrong, data), error => error.diagnostic.reason === 'CURRENT_ATTACHMENT_EVIDENCE_MISSING');
  assert.deepEqual(validateTeachbackOutput(good, data), good);
});

test('missing current attachment coverage permits one repair without replacing student evidence', async () => {
  const data = input(), good = feedback(data), missing = { ...good, evidence: good.evidence.filter(item => item.kind === 'student') };
  await bridge(async (_request, count) => ({ content: JSON.stringify(count === 1 ? missing : good) }), async calls => {
    assert.deepEqual(await generateTeachback(data, new AbortController().signal), good);
    assert.equal(calls.length, 2);
    assert.equal(JSON.parse(calls[1].messages[2].content).validationFeedback.reason, 'CURRENT_ATTACHMENT_EVIDENCE_MISSING');
  });
  const fileOnly = { ...good, evidence: good.evidence.filter(item => item.kind === 'attachment') };
  assert.throws(() => validateTeachbackOutput(fileOnly, data), error => error.diagnostic.reason === 'CURRENT_STUDENT_EVIDENCE_MISSING');
  data.session.turns[0].attachments = [];
  assert.deepEqual(validateTeachbackOutput(missing, data), missing);
});
