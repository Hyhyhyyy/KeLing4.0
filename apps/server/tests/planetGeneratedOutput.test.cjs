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

test('empty optional media placeholders are absence, while invalid actual media remains rejectable',()=>{
 for(const materials of[null,{}, {links:[]},{links:[],diagram:null}])assert.deepEqual(normalizeGeneratedQuestionAnswers({id:'q',materials}),{id:'q'});
 const diagram={title:'x',description:'x',elements:[{kind:'script'}]},links=[{sourceId:'missing',excerpt:'invented'}];
 assert.deepEqual(normalizeGeneratedQuestionAnswers({materials:{links:[],diagram}}),{materials:{diagram}});
 assert.deepEqual(normalizeGeneratedQuestionAnswers({materials:{links,diagram:null}}),{materials:{links}});
 for(const materials of[{links:null},{extra:'untrusted'},{diagram:'bad'}])assert.deepEqual(normalizeGeneratedQuestionAnswers({materials}),{materials});
});

test('new generated plain integer answers accept equivalent common Chinese notation without changing old grading',()=>{
 const forms=[['0','零'],['10','十'],['15','十五'],['175','一百七十五'],['101','一百零一'],['1010','一千零一十'],['10001',null],['0015',null],['1.5',null],['15年',null]];
 for(const [value,chinese] of forms){const q={kind:'fill_blank',acceptedAnswers:[value]};assert.deepEqual(normalizeGeneratedQuestionAnswers(q).acceptedAnswers,chinese?[value,chinese]:[value]);assert.deepEqual(q.acceptedAnswers,[value]);}
 const q={kind:'fill_blank',acceptedAnswers:['15','十五']};assert.deepEqual(normalizeGeneratedQuestionAnswers(q).acceptedAnswers,['15','十五']);
});
