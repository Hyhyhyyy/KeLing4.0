const test=require('node:test'),assert=require('node:assert/strict');
const {normalizeGeneratedQuestionAnswers,normalizeGeneratedPlanetAnswers}=require('../src/learning/planetGeneratedOutput');
test('generated fill alternatives drop only exact equivalents under existing grading normalization',()=>{
 const q={kind:'fill_blank',acceptedAnswers:['ＡＢＣ','abc','  ABC  ','2025—2028','2025-2028','2025至2028']},copy=structuredClone(q),out=normalizeGeneratedQuestionAnswers(q);
 assert.deepEqual(out.acceptedAnswers,['ＡＢＣ','2025—2028','2025-2028','2025至2028']);assert.deepEqual(q,copy);
});
test('normalization does not alter choices, scoring indices, invalid data or saved question identity',()=>{
 for(const q of[{kind:'single_choice',options:['same','same'],answerIndex:0},{kind:'fill_blank',acceptedAnswers:[1,'1']},{kind:'fill_blank',acceptedAnswers:Array(13).fill('x')},null])assert.equal(normalizeGeneratedQuestionAnswers(q),q);
 const p={regions:[{id:'r1',questions:[{id:'q1',kind:'fill_blank',acceptedAnswers:['x','X']},{id:'q2',kind:'single_choice',answerIndex:1,options:['a','b']}]}]},original=structuredClone(p);
 const out=normalizeGeneratedPlanetAnswers(p);assert.deepEqual(out.regions[0].questions[0],{id:'q1',kind:'fill_blank',acceptedAnswers:['x']});assert.deepEqual(out.regions[0].questions[1],p.regions[0].questions[1]);assert.deepEqual(p,original);
});
