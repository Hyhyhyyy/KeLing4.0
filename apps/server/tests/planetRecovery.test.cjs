const {test,afterEach}=require('node:test');
const assert=require('node:assert/strict');
const {applyTargetedPlanetRepair,planetGenerationInput,generateNativePlanet,registerLearningPlanetGenerator}=require('../src/learning/planets');
const {registerPlanetContentReviewer,planetContentReviewInstructions}=require('../src/learning/planetReview');
const {registerTopicResearchProvider}=require('../src/learning/topicResearch');
const {groundedInput}=require('../src/learning/planetEnhancement');
const jwtBefore=process.env.JWT_SECRET;
afterEach(()=>{registerLearningPlanetGenerator(undefined);registerPlanetContentReviewer(undefined);registerTopicResearchProvider(undefined);if(jwtBefore===undefined)delete process.env.JWT_SECRET;else process.env.JWT_SECRET=jwtBefore;});
const sourceRows=[1,2].map(i=>({title:'合成资料'+i,url:'https://example.org/rules/'+i,summary:'这段原始检索响应用于验证来源引用和定向修复，不是实际规则材料。'}));
function body(){return {title:'合成课程',story:'只供测试',planetStyleIndex:1,meaningAnalysis:{overview:'原语境',interpretations:[{label:'主题',description:'说明',context:'测试'}],contrasts:[],caveats:[]},regions:[1,2,3].map(i=>({id:'r'+i,title:'区域'+i,description:'原描述',lesson:'原区域课文，明确说明所教概念及其适用边界。',objectives:['理解范围'],estimatedMinutes:10,prerequisiteIds:i===1?[]:['r'+(i-1)],sourceIds:['s1'],questions:[0,1].map(j=>{const q={id:'q'+i+j,kind:'single_choice',prompt:'原题'+i+j,options:['甲','乙','丙','丁'],answerIndex:0,explanation:'原解析',sourceIds:['s1']};if(i===2)return {...q,kind:'true_false',options:['是','否']};if(i===3)return {...q,kind:'fill_blank',options:[],acceptedAnswers:['7','七']};return q;})})),knowledgeGraph:{nodes:[1,2,3,4].map(i=>({id:'n'+i,title:'节点'+i,summary:'原节点说明',sourceIds:['s1']})),edges:[{source:'n1',target:'n2',label:'包含',kind:'hierarchy'}]}};}
const issue=(targetType,targetId)=>({targetType,targetId,code:'SOURCE_SUPPORT_MISSING',reason:'合成内容缺口',evidence:[]});
function review(draft,issues=[]){return {reviewedQuestionIds:draft.regions.flatMap(r=>r.questions.map(q=>q.id)),reviewedRegionIds:draft.regions.map(r=>r.id),reviewedNodeIds:draft.knowledgeGraph.nodes.map(n=>n.id),issues,orderingChecks:[]};}

test('targeted repair changes only named entities and keeps identities, citations and all unrelated data',()=>{
 const original=body(),before=structuredClone(original),proposal=body();
 proposal.title='越界修改';proposal.meaningAnalysis.overview='越界语境';proposal.regions[0].questions[0].prompt='只修这道题';proposal.regions[0].questions[1].prompt='不许改的题';
 proposal.regions[1].lesson='指定修复的课文';proposal.regions[1].title='不许改的区域标题';proposal.regions[1].sourceIds=['fake'];
 proposal.knowledgeGraph.nodes[0]={id:'n1',title:'指定标题',summary:'指定摘要',sourceIds:['fake']};proposal.knowledgeGraph.edges=[];
 const result=applyTargetedPlanetRepair(original,proposal,[issue('question','q10'),issue('lesson','r2'),issue('graphNode','n1')]);
 const expected=structuredClone(original);expected.regions[0].questions[0].prompt='只修这道题';expected.regions[1].lesson='指定修复的课文';expected.knowledgeGraph.nodes[0].title='指定标题';expected.knowledgeGraph.nodes[0].summary='指定摘要';
 assert.deepEqual(result,expected);assert.deepEqual(original,before);
});

test('missing, moved or duplicate repair targets fail instead of deleting questions or substituting ids',()=>{
 for(const change of [p=>p.regions[0].questions.shift(),p=>{p.regions[1].questions.push(p.regions[0].questions.shift());},p=>p.regions[0].questions.push(structuredClone(p.regions[0].questions[0]))]){
  const proposal=body();change(proposal);assert.throws(()=>applyTargetedPlanetRepair(body(),proposal,[issue('question','q10')]),e=>e.code==='CONTENT_REVIEW_FAILED');
 }
});

test('recovery input validates public anchors and grounding forwards only actual user background',async()=>{
 const recovery={clarification:'我关注团队项目的规则版本',anchorUrls:['https://example.org/rules/1/#section']};
 const parsed=planetGenerationInput.parse({subject:'飞盘',recovery});assert.equal(parsed.recovery.anchorUrls[0],'https://example.org/rules/1');
 for(const bad of [{clarification:'x'.repeat(1201),anchorUrls:[]},{clarification:'',anchorUrls:['http://localhost/a']},{clarification:'',anchorUrls:Array(4).fill('https://example.org/a')}])assert.throws(()=>planetGenerationInput.parse({subject:'飞盘',recovery:bad}));
 assert.throws(()=>planetGenerationInput.parse({subject:'飞盘',recovery:{clarification:'',anchorUrls:['https://example.org/'+ 'a'.repeat(300)]}}),error=>error.issues.some(issue=>issue.message.includes('300字符')));
 assert.equal(planetGenerationInput.parse({subject:'飞盘',recovery:{clarification:'',anchorUrls:['https://example.org/rule#'+'a'.repeat(400)]}}).recovery.anchorUrls[0],'https://example.org/rule');
 registerTopicResearchProvider(async()=>({results:sourceRows}));
 const result=await groundedInput({...parsed,credentials:{apiKey:'DO_NOT_FORWARD'}},new AbortController().signal);
 assert.deepEqual(result.recovery,parsed.recovery);assert.ok(!JSON.stringify(result).includes('DO_NOT_FORWARD'));assert.ok(result.research.queries[0].includes(recovery.clarification));
 let calls=0;registerLearningPlanetGenerator(async()=>{calls++;return body();});
 await assert.rejects(()=>generateNativePlanet({subject:'飞盘',recovery:{clarification:'',anchorUrls:['https://example.org/unknown']},generateArtwork:false},undefined,new AbortController().signal),e=>e.code==='RESEARCH_INSUFFICIENT');assert.equal(calls,0);
});

test('one structural and one targeted content repair share the same signal and preserve accepted questions',async()=>{
 process.env.JWT_SECRET='isolated-recovery-test-secret-at-least-32-bytes';registerTopicResearchProvider(async()=>({results:sourceRows}));
 const signal=new AbortController().signal;let calls=0,reviews=0;
 registerLearningPlanetGenerator(async(input,received)=>{assert.equal(received,signal);calls++;const result=body();if(calls===1)delete result.knowledgeGraph;if(calls===3){result.regions[0].questions[0].prompt='已修复';result.regions[0].questions[1].prompt='越界改写';result.meaningAnalysis.overview='越界语境';assert.match(input.validationFeedback,/只修复下列审核实际指向/);}return result;});
 registerPlanetContentReviewer(async draft=>{reviews++;return review(draft,reviews===1?[issue('question','q10')]:[]);});
 const output=await generateNativePlanet({subject:'合成恢复',questionCount:6,generateArtwork:false},undefined,signal);
 assert.equal(calls,3);assert.equal(reviews,2);assert.equal(output.draft.regions[0].questions[0].prompt,'已修复');assert.equal(output.draft.regions[0].questions[1].prompt,'原题11');assert.equal(output.draft.meaningAnalysis.overview,'原语境');assert.equal(output.draft.regions.flatMap(r=>r.questions).length,6);
});

test('failed targeted review never starts an unbounded third content attempt',async()=>{
 process.env.JWT_SECRET='isolated-recovery-test-secret-at-least-32-bytes';registerTopicResearchProvider(async()=>({results:sourceRows}));let calls=0,reviews=0;
 registerLearningPlanetGenerator(async()=>{calls++;return body();});registerPlanetContentReviewer(async draft=>{reviews++;return review(draft,[issue('question','q10')]);});
 await assert.rejects(()=>generateNativePlanet({subject:'合成失败',questionCount:6,generateArtwork:false},undefined,new AbortController().signal),e=>e.code==='CONTENT_REVIEW_FAILED');assert.equal(calls,2);assert.equal(reviews,2);
 assert.match(planetContentReviewInstructions,/代入当前空位/);assert.match(planetContentReviewInstructions,/不要求把课文里的完整名称/);assert.match(planetContentReviewInstructions,/规则纠正必须有实际条款支持/);
});
