const { test } = require('node:test');
const assert = require('node:assert/strict');
const { registerNativeAiBridge } = require('../src/ai/native');
const { AIError } = require('../src/ai/catalog');
const { generateTeachback } = require('../src/learning/teachbackModel');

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
  const evidence = [{ kind: 'student', id: turn.id, quote: turn.studentText }];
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
