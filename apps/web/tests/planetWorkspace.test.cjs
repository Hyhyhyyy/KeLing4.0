const {test}=require('node:test');
const assert=require('node:assert/strict');
const harness=require('./expeditionHarness.cjs');
const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
const fixture=(subject='天文学')=>({draft:{id:'planet-astronomy',subject,level:'初学者',goal:'理解恒星',title:'星光探索站',story:'从观测到理解，探索恒星的世界。',planetStyleIndex:2,reviewStatus:'UNREVIEWED',generatedBy:{providerId:'fixture',model:'test-model',at:'2026-11-27T00:00:00Z'},regions:Array.from({length:3},(_,i)=>({id:'region-'+i,title:'恒星区域 '+i,description:'观察与比较',prerequisiteIds:i?['region-'+(i-1)]:[],estimatedMinutes:10,lesson:'恒星通过内部过程释放能量。',objectives:['辨别恒星'],questions:[{id:'question-'+i,prompt:'哪一个是恒星？',options:['太阳','月球'],answerIndex:0,explanation:'太阳是恒星，月球是地球的天然卫星。'}]}))},draftToken:'signed-fixture'});

test('fresh workspace is empty; explicit sample and repeated guest setup preserve user records',async()=>{
 const h=harness();h.guest(false);
 for(const key of ['courses','tasks','notes','nodes'])assert.equal(h.getGuestWorkspace()[key].length,0,key);
 const own=await h.handleGuestData('POST','/courses',{name:'中国历史'});
 await h.useAppStore.getState().startGuest();
 assert.equal(h.getGuestWorkspace().courses[0].id,own.course.id);
 const sample=h.seedGuestSample();assert.equal(h.seedGuestSample().id,sample.id);
 assert.equal(h.getGuestWorkspace().courses.length,2);
 assert.equal(h.getGuestWorkspace().courses[0].name,'中国历史');
});

test('arbitrary subject reaches real generation transport; failed or malformed generations create no content',async()=>{
 const h=harness();h.guest(false);let captured;
 h.setFetch(async(url,options)=>{captured={url,options};return response(fixture('中国历史'));});
 const result=await h.planetAPI.generate({subject:'中国历史',goal:'理解朝代变迁',credentials:{providerId:'fixture',apiKey:'temporary-key',baseUrl:''},model:'test-model'});
 assert.equal(result.draft.subject,'中国历史');assert.match(captured.url,/\/planets\/generate$/);
 assert.equal(JSON.parse(captured.options.body).subject,'中国历史');assert.equal(captured.options.headers.Authorization,undefined);
 assert.equal(h.getGuestWorkspace().courses.length,0);
 h.setFetch(async()=>response({code:'NOT_CONFIGURED'},503));
 await assert.rejects(()=>h.planetAPI.generate({subject:'英语'}),/模型服务尚未连接/);
 h.setFetch(async()=>response({draft:{},draftToken:'invalid'}));
 await assert.rejects(()=>h.planetAPI.generate({subject:'英语'}),/未通过检查/);
 assert.equal(h.getGuestWorkspace().courses.length,0);
 assert.equal(h.context.localStorage.getItem('temporary-key'),null);
});

test('confirmation is idempotent and creates connected course nodes plus first task',async()=>{
 const h=harness();h.guest(false);const draft=fixture();
 const [a,b]=await Promise.all([h.planetAPI.confirm(draft,'confirm-one'),h.planetAPI.confirm(draft,'confirm-one')]);
 assert.equal(a.id,b.id);assert.equal(h.getGuestWorkspace().courses.length,1);
 const w=h.getGuestWorkspace();assert.equal(w.nodes.length,3);assert.equal(w.tasks.length,1);assert.equal(w.nodes[1].parentIds[0],w.nodes[0].id);assert.equal(w.tasks[0].courseId,a.courseId);
 assert.equal((await h.planetAPI.get(a.id)).draft.subject,'天文学');
 const reused=fixture('英语');await assert.rejects(()=>h.planetAPI.confirm(reused,'confirm-one'),/另一颗星球/);
 assert.equal(w.courses[0].masteryLevel,0);assert.equal(w.user.exp,0);
});

test('practice enforces prerequisites and bounds; retry idempotency does not inflate attempts or mastery',async()=>{
 const h=harness();h.guest(false);const p=await h.planetAPI.confirm(fixture(),'confirm');
 await assert.rejects(()=>h.planetAPI.answer(p.id,'question-1',0,'locked'),/前面的探索区域/);
 await assert.rejects(()=>h.planetAPI.answer(p.id,'question-0',8,'invalid'),/数值无效/);
 let result=await h.planetAPI.answer(p.id,'question-0',1,'wrong');assert.equal(result.feedback.correct,false);assert.equal(result.planet.progress.completedRegionIds.length,0);
 const [first,retry]=await Promise.all([h.planetAPI.answer(p.id,'question-0',0,'correct'),h.planetAPI.answer(p.id,'question-0',0,'correct')]);
 assert.equal(first.planet.progress.answers['question-0'].attempts,2);assert.equal(retry.planet.progress.answers['question-0'].attempts,2);
 result=await h.planetAPI.answer(p.id,'question-1',0,'second');assert.equal(result.planet.progress.completedRegionIds.length,2);
 assert.equal(h.getGuestWorkspace().courses[0].masteryLevel,0);assert.equal(h.getGuestWorkspace().user.exp,0);
 h.endGuestSession();h.guest(false);assert.equal((await h.planetAPI.list()).length,0);await assert.rejects(()=>h.planetAPI.get(p.id),/不在当前学习空间/);
});

test('late generated response cannot populate a different guest session',async()=>{
 const h=harness();h.guest(false);let release;
 h.setFetch(()=>new Promise(resolve=>{release=()=>resolve(response(fixture()));}));
 const pending=h.planetAPI.generate({subject:'天文学'});h.endGuestSession();h.guest(false);release();
 await assert.rejects(()=>pending,/学习空间已切换/);assert.equal((await h.planetAPI.list()).length,0);
});

test('signed-in generation and confirmation keep account bearer and use server records',async()=>{
 const h=harness();h.account();const d=fixture('物理');const p={id:d.draft.id,courseId:'server-course',draft:d.draft,progress:{answers:{},completedRegionIds:[]},createdAt:d.draft.generatedBy.at,updatedAt:d.draft.generatedBy.at};const calls=[];
 h.setFetch(async(url,options)=>{calls.push({url,options});return response(url.endsWith('/confirm')?{planet:p}:url.endsWith('/generate')?d:{planets:[p]});});
 const draft=await h.planetAPI.generate({subject:'物理'});assert.equal((await h.planetAPI.confirm(draft,'account-confirm')).courseId,'server-course');assert.equal((await h.planetAPI.list()).length,1);
 assert.ok(calls.every(c=>c.options.headers.Authorization==='Bearer verified-account-a'));
 assert.equal(JSON.parse(calls[1].options.body).clientRequestId,'account-confirm');
});

test('asynchronous native generation polls its opaque token and does not create a course until confirmation',async()=>{
 const h=harness();h.guest(false);let calls=0;const d=fixture('经济学');
 h.setFetch(async(url,options)=>{calls++;if(url.endsWith('/generate'))return response({jobId:'job-1',jobToken:'opaque-session-token',status:'RUNNING'},202);assert.match(url,/generation-jobs\/job-1$/);assert.equal(options.headers['X-Planet-Job-Token'],'opaque-session-token');assert.equal(options.headers.Authorization,undefined);return response({status:'SUCCEEDED',...d});});
 const result=await h.planetAPI.generate({subject:'经济学'});assert.equal(result.draft.subject,'经济学');assert.equal(calls,2);assert.equal(h.getGuestWorkspace().courses.length,0);
});

test('stopping asynchronous generation preserves the empty workspace and stops polling',async()=>{
 const h=harness();h.guest(false);let calls=0;const controller=new AbortController();
 h.setFetch(async()=>{calls++;return response({jobId:'job-abort',jobToken:'opaque',status:'RUNNING'},202);});
 const pending=h.planetAPI.generate({subject:'地理'},controller.signal);controller.abort();await assert.rejects(()=>pending,/停止等待/);assert.equal(calls,1);assert.equal(h.getGuestWorkspace().courses.length,0);
});

test('common subject illustrations are selected semantically, with unknown subjects using fallback',()=>{
 const path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
 const code=esbuild.buildSync({entryPoints:[path.resolve(__dirname,'../src/components/subjectPlanetCatalog.ts')],bundle:true,platform:'node',format:'cjs',write:false,loader:{'.css':'empty'},define:require('../../../scripts/lib/vite-test-env.cjs')}).outputFiles[0].text;
 const exports={},context={module:{exports},exports,require,process};vm.runInNewContext(code,context);const pick=context.module.exports.subjectPlanet;
 for(const [subject,id] of [['高等数学','math'],['英语','english'],['中国历史','history'],['计算机科学','computer'],['经济学','economics'],['思想政治','politics'],['语文','chinese'],['物理学','physics'],['化学','chemistry'],['生物学','biology'],['地理学','geography'],['美术','arts']])assert.equal(pick(subject)?.id,id,subject);
 assert.equal(pick('自定义专题'),undefined);
});

test('generation preserves selected internet context and question volume in transport',async()=>{
 const h=harness();h.guest(false);let body;
 h.setFetch(async(_url,options)=>{body=JSON.parse(options.body);return response(fixture('奶龙学'));});
 await h.planetAPI.generate({subject:'奶龙学',contextMode:'internet_culture',questionCount:18,goal:'理解网络二创的用法'});
 assert.equal(body.contextMode,'internet_culture');assert.equal(body.questionCount,18);assert.equal(body.goal,'理解网络二创的用法');
 assert.equal(h.getGuestWorkspace().courses.length,0);
});

test('research failures keep the topic editable and create no course',async()=>{
 const h=harness();h.guest(false);
 h.setFetch(async()=>response({code:'INSUFFICIENT_RESEARCH'},422));
 await assert.rejects(()=>h.planetAPI.generate({subject:'无法核实的主题',contextMode:'internet_culture'}),/检索资料不足/);
 h.setFetch(async()=>response({code:'RESEARCH_UNAVAILABLE'},503));
 await assert.rejects(()=>h.planetAPI.generate({subject:'奶龙学'}),/联网资料服务未能完成本次检索/);
 assert.equal(h.getGuestWorkspace().courses.length,0);
});

function practiceHelpers(){
 const path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
 const code=esbuild.buildSync({entryPoints:[path.resolve(__dirname,'../src/pages/Planets/practiceAnswers.ts')],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text;
 const exports={},context={module:{exports},exports,require,process,URL};vm.runInNewContext(code,context);return context.module.exports;
}

test('practice response builder keeps six formats distinct and does not auto-confirm self review',()=>{
 const {questionResponse,describeResponse}=practiceHelpers(),q={options:['甲','乙','丙']};
 const call=(kind,selected,multiple,text,order,selfReview)=>questionResponse({...q,kind},selected,multiple,text,order,selfReview);
 const plain=value=>JSON.parse(JSON.stringify(value));
 assert.deepEqual(plain(call(undefined,1,[],'',[])),{selectedIndex:1});
 assert.deepEqual(plain(call('true_false',0,[],'',[])),{selectedIndex:0});
 assert.deepEqual(plain(call('multiple_choice',null,[2,0],'',[])),{selectedIndices:[0,2]});
 assert.deepEqual(plain(call('fill_blank',null,[],'  网络文化  ',[])),{text:'网络文化'});
 assert.deepEqual(plain(call('ordering',null,[],'',[2,0,1])),{orderedIndices:[2,0,1]});
 assert.equal(call('ordering',null,[],'',[0,0,2]),null);
 assert.equal(call('multiple_choice',null,[],'',[]),null);
 assert.equal(call('short_answer',null,[],' ',[]),null);
 assert.deepEqual(plain(call('short_answer',null,[],'我的解释',[])),{text:'我的解释'});
 assert.deepEqual(plain(call('short_answer',null,[],'我的解释',[],true)),{text:'我的解释',selfReview:true});
 assert.equal(describeResponse(q,{orderedIndices:[2,0,1]}),'1. 丙\n2. 甲\n3. 乙');
});

test('ordering controls preserve each item and research links reject executable or credential URLs',()=>{
 const {moveOrder,sourceUrl}=practiceHelpers(),order=[0,1,2];
 assert.equal(moveOrder(order,0,-1),order);assert.equal(moveOrder(order,2,1),order);
 assert.deepEqual(Array.from(moveOrder(order,1,-1)),[1,0,2]);assert.deepEqual(order,[0,1,2]);
 assert.equal(sourceUrl('https://example.org/source?id=3'),'https://example.org/source?id=3');
 for(const value of ['javascript:alert(1)','data:text/html,test','https://user:password@example.org/','not-a-url'])assert.equal(sourceUrl(value),undefined);
});

test('legacy draft canonical bytes retain signed field order without new defaults',()=>{
 const h=harness(),d=fixture().draft;
 const canonical={id:d.id,subject:d.subject,level:d.level,goal:d.goal,title:d.title,story:d.story,planetStyleIndex:d.planetStyleIndex,regions:d.regions,reviewStatus:d.reviewStatus,generatedBy:d.generatedBy};
 assert.equal(JSON.stringify(h.validatePlanetDraft(d)),JSON.stringify(canonical));
 assert.equal(Object.hasOwn(h.validatePlanetDraft(d).regions[0].questions[0],'kind'),false);
});

function diverseFixture(){
 const d=fixture().draft;
 const base=(id,kind,more)=>({id,kind,prompt:id,options:[],answerIndex:0,explanation:'参考解析',...more});
 d.regions[0].questions=[
  base('multi','multiple_choice',{options:['甲','乙','丙'],answerIndices:[0,2]}),
  base('bool','true_false',{options:['是','否'],answerIndex:1}),
  base('blank','fill_blank',{acceptedAnswers:['ABC','甲 乙']}),
  base('order','ordering',{options:['开始','结束','过程'],answerIndices:[0,2,1]}),
  base('short','short_answer',{referenceAnswer:'原作设定与网络二创不能混为一谈。',rubric:['区分语境','给出依据']}),
 ];
 return d;
}

test('mixed practice uses sets, exact order and normalized exact text without false semantic grading',()=>{
 const h=harness(),d=h.validatePlanetDraft(diverseFixture());let p=h.emptyPlanetProgress();
 const submit=(id,value)=>{const r=h.answerPlanetQuestion(d,p,id,value);p=r.progress;return r.feedback;};
 assert.equal(submit('multi',{selectedIndices:[2,0]}).correct,true);
 assert.equal(submit('multi',{selectedIndices:[0,1,2]}).correct,false);
 assert.throws(()=>submit('multi',{selectedIndices:[0,0]}),/重复/);
 assert.equal(submit('bool',{selectedIndex:1}).correct,true);
 assert.equal(submit('blank',{text:'  ＡＢＣ  '}).correct,true);
 assert.equal(submit('blank',{text:'甲\n乙'}).correct,true);
 assert.equal(submit('blank',{text:'甲乙'}).correct,false);
 assert.equal(submit('order',{orderedIndices:[0,2,1]}).correct,true);
 assert.equal(submit('order',{orderedIndices:[2,0,1]}).correct,false);
 assert.throws(()=>submit('order',{orderedIndices:[0,1]}),/数量无效/);
});

test('short answer needs a previous matching answer and explicit review; changed text resets review',()=>{
 const h=harness(),d=h.validatePlanetDraft(diverseFixture());d.regions[0].questions=d.regions[0].questions.filter(q=>q.id==='short');let p=h.emptyPlanetProgress();
 assert.throws(()=>h.answerPlanetQuestion(d,p,'short',{text:'我的解释',selfReview:true}),/先提交/);
 let r=h.answerPlanetQuestion(d,p,'short',{text:'我的解释'});p=r.progress;
 assert.equal(r.feedback.correct,false);assert.equal(r.feedback.requiresSelfReview,true);assert.equal(p.completedRegionIds.length,0);
 assert.throws(()=>h.answerPlanetQuestion(d,p,'short',{text:'另一个解释',selfReview:true}),/先提交/);
 r=h.answerPlanetQuestion(d,p,'short',{text:'我的解释',selfReview:true});p=r.progress;
 assert.equal(r.feedback.correct,false);assert.equal(p.answers.short.reviewed,true);assert.equal(p.completedRegionIds[0],'region-0');
 r=h.answerPlanetQuestion(d,p,'short',{text:'修改后的解释'});
 assert.equal(r.progress.answers.short.reviewed,false);assert.equal(r.progress.completedRegionIds.length,0);
});

test('citations and artwork validation reject unknown sources and unsafe image URLs',()=>{
 const h=harness(),d=diverseFixture();
 d.research={status:'grounded',intent:'网络文化语境',sources:[{id:'s1',title:'来源',url:'https://example.org/article',snippet:'原作和二创的区别'}],searchedAt:'2026-11-28T00:00:00Z',queries:['奶龙学']};
 d.regions[0].questions[0].sourceIds=['s1'];
 d.artwork={status:'generated',url:'https://images.example.org/planet.png',prompt:'星球插画'};
 assert.equal(h.validatePlanetDraft(d).research.sources[0].id,'s1');
 d.regions[0].questions[0].sourceIds=['unknown'];assert.throws(()=>h.validatePlanetDraft(d),/引用必须/);d.regions[0].questions[0].sourceIds=['s1'];
 for(const url of ['http://images.example.org/p.png','https://127.0.0.1/p.png','https://localhost/p.png','https://[::1]/p.png','https://user:pass@example.org/p.png']){d.artwork.url=url;assert.throws(()=>h.validatePlanetDraft(d),/网址/);}
 d.artwork={status:'fallback',prompt:'图像生成失败'};assert.equal(h.validatePlanetDraft(d).artwork.status,'fallback');
});

function graphFixture(){return {nodes:Array.from({length:7},(_,i)=>({id:'n'+i,title:'概念'+i,summary:'知识解释'+i,sourceIds:[]})),edges:[{source:'n0',target:'n1',label:'包含',kind:'hierarchy'},{source:'n0',target:'n2',label:'包含',kind:'hierarchy'},{source:'n2',target:'n3',label:'应用',kind:'hierarchy'},{source:'n1',target:'n3',label:'辨析',kind:'related'}]};}
test('adaptive graph keeps arbitrary branches; hierarchy cycles and unknown nodes are rejected',async()=>{
 const h=harness(),d=fixture();d.draft.knowledgeGraph=graphFixture();h.guest(false);
 assert.equal(h.validatePlanetDraft(d.draft).knowledgeGraph.nodes.length,7);
 await h.planetAPI.confirm(d,'graph-confirmation');assert.equal(h.getGuestWorkspace().nodes.length,7);
 assert.equal(h.getGuestWorkspace().nodes.find(n=>n.name==='概念3').parentIds.length,1);
 d.draft.knowledgeGraph.edges.push({source:'n3',target:'n0',label:'循环',kind:'hierarchy'});assert.throws(()=>h.validatePlanetDraft(d.draft),/不能循环/);
 d.draft.knowledgeGraph.edges.pop();d.draft.knowledgeGraph.edges.push({source:'n3',target:'unknown',label:'无效',kind:'related'});assert.throws(()=>h.validatePlanetDraft(d.draft),/节点无效/);
});

test('guest question regeneration preserves other questions, clears replaced answer and relocks dependents',async()=>{
 const h=harness();h.guest(false);const d=fixture();const p=await h.planetAPI.confirm(d,'regenerate-confirmation');
 await h.planetAPI.answer(p.id,'question-0',0,'first-answer');await h.planetAPI.answer(p.id,'question-1',0,'second-answer');
 h.setFetch(async(url,options)=>{assert.match(url,/regenerate-preview$/);const body=JSON.parse(options.body);assert.equal(body.kind,'question');assert.equal(body.questionId,'question-0');assert.equal(body.draftToken,d.draftToken);const next=structuredClone(body.draft);next.regions[0].questions[0].id='new-question';return response({draft:next,draftToken:'revised-token'});});
 const changed=await h.planetAPI.regenerate(p.id,'question','用更贴近语境的题目','question-regenerate','question-0');
 assert.equal(changed.progress.answers['question-0'],undefined);assert.equal(changed.progress.answers['question-1'].correct,true);assert.equal(changed.progress.completedRegionIds.length,0);
 assert.equal(changed.draft.regions[1].questions[0].id,'question-1');
 h.setFetch(async()=>response({code:'ARTWORK_FAILED'},502));await assert.rejects(()=>h.planetAPI.regenerate(p.id,'artwork','像素风','image-regenerate'),/形象生成未完成.*具体原因/);
 assert.equal((await h.planetAPI.get(p.id)).draft.regions[0].questions[0].id,'new-question');
});

function fragmentResearch(){return {status:'grounded',intent:'本次相似练习检索',sources:[{id:'local1',title:'相似知识资料',url:'https://example.org/similar',snippet:'恒星发光，月球反射太阳光。'}],queries:['恒星和卫星的区别'],searchedAt:'2026-11-28T00:00:00Z'};}
function addFragments(d){const q=d.regions[0].questions[0];d.regions[0].questions.push(...[1,2].map(i=>({...q,id:'fragment-'+i,prompt:'相似题 '+i,similarTo:q.id,sourceIds:['local1'],practiceResearch:fragmentResearch()})));return d;}

test('similar fragments require their own grounded sources, same-region parents and acyclic lineage',()=>{
 const h=harness(),d=addFragments(fixture().draft);assert.equal(h.validatePlanetDraft(d).regions[0].questions.length,3);
 for(const change of [q=>delete q.practiceResearch,q=>delete q.similarTo,q=>q.practiceResearch.status='insufficient',q=>q.sourceIds=['global-only'],q=>q.sourceIds=[],q=>q.similarTo='question-1',q=>q.similarTo=q.id]){
  const bad=structuredClone(d);change(bad.regions[0].questions[1]);assert.throws(()=>h.validatePlanetDraft(bad));
 }
 const cycle=structuredClone(d);cycle.regions[0].questions[1].similarTo='fragment-2';cycle.regions[0].questions[2].similarTo='fragment-1';assert.throws(()=>h.validatePlanetDraft(cycle),/循环/);
 // A later explicit rewrite may change a parent's kind without rewriting existing drills.
 d.regions[0].questions[0]={...d.regions[0].questions[0],kind:'multiple_choice',answerIndices:[0]};assert.equal(h.validatePlanetDraft(d).regions[0].questions[1].kind,undefined);
 const many=fixture().draft;const base=many.regions[0].questions[0];many.regions[0].questions=Array.from({length:30},(_,i)=>i?{...base,id:'extra-'+i,similarTo:base.id,sourceIds:['local1'],practiceResearch:fragmentResearch()}:base);assert.equal(h.validatePlanetDraft(many).regions[0].questions.length,30);
 many.regions[0].questions.push({...many.regions[0].questions[1],id:'extra-30'});assert.throws(()=>h.validatePlanetDraft(many),/数量/);
 const tooManyBase=fixture().draft;tooManyBase.regions[0].questions=Array.from({length:7},(_,i)=>({...base,id:'base-'+i}));assert.throws(()=>h.validatePlanetDraft(tooManyBase),/基础练习/);
});

test('guest similar search retains original answers, completed regions and the refreshed confirmation token',async()=>{
 const h=harness();h.guest(false);const generation=fixture(),p=await h.planetAPI.confirm(generation,'fragments-confirm');
 await h.planetAPI.answer(p.id,'question-0',0,'original-answer');await h.planetAPI.answer(p.id,'question-1',0,'next-answer');
 h.setFetch(async(url,options)=>{const body=JSON.parse(options.body);assert.match(url,/regenerate-preview$/);assert.equal(body.kind,'similar');assert.equal(body.questionId,'question-0');assert.equal(body.draftToken,'signed-fixture');return response({draft:addFragments(body.draft),draftToken:'signed-with-fragments'});});
 const result=await h.planetAPI.regenerate(p.id,'similar','同题型再做两道','similar-request','question-0');assert.equal(result.progress.answers['question-0'].attempts,1);assert.equal(result.progress.answers['question-1'].correct,true);assert.equal(result.progress.completedRegionIds.length,2);
 const wrong=await h.planetAPI.answer(p.id,'fragment-1',1,'fragment-wrong');assert.equal(wrong.feedback.correct,false);assert.equal(wrong.planet.progress.completedRegionIds.length,2);
 const right=await h.planetAPI.answer(p.id,'fragment-1',0,'fragment-right');assert.equal(right.feedback.correct,true);assert.equal(right.planet.progress.completedRegionIds.length,2);
 h.setFetch(async(_url,options)=>{const body=JSON.parse(options.body);assert.equal(body.draftToken,'signed-with-fragments');return response({draft:body.draft,draftToken:'signed-again'});});
 await h.planetAPI.regenerate(p.id,'artwork','保持主题','after-similar');
});

test('preview similar search returns a newly signed draft without creating guest data',async()=>{
 const h=harness();h.guest(false);const d=fixture();h.setFetch(async(_url,options)=>{const body=JSON.parse(options.body);assert.equal(body.kind,'similar');return response({draft:addFragments(body.draft),draftToken:'new-preview-signature'});});
 const result=await h.planetAPI.regeneratePreview(d,'similar','再做两道','preview-fragments','question-0');assert.equal(result.draftToken,'new-preview-signature');assert.equal(result.draft.regions[0].questions.length,3);assert.equal((await h.planetAPI.list()).length,0);
});

test('hint requests include lesson and visible question but omit grading and answer fields',()=>{
 const esbuild=require('esbuild'),vm=require('node:vm'),path=require('node:path');const code=esbuild.buildSync({entryPoints:[path.resolve(__dirname,'../src/services/planetHints.ts')],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text;const exports={},context={module:{exports},exports,require};vm.runInNewContext(code,context);
 const d=diverseFixture(),q={...d.regions[0].questions[4],explanation:'SECRET_EXPLANATION',referenceAnswer:'SECRET_ANSWER',rubric:['SECRET_RUBRIC'],acceptedAnswers:['SECRET_ACCEPTED']};
 const output=context.module.exports.planetHintContext(d,d.regions[0],q,'从哪里开始？');assert.match(output.message,/从哪里开始/);assert.match(output.message,/不直接揭示答案/);assert.equal(output.sources[0].text,d.regions[0].lesson);assert.doesNotMatch(JSON.stringify(output),/SECRET_|answerIndex|answerIndices|referenceAnswer|acceptedAnswers|rubric/);
});

test('visible question material uses local research links and safe SVG while hints retain diagram data without answers',()=>{
 const esbuild=require('esbuild'),vm=require('node:vm'),path=require('node:path'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');const code=esbuild.buildSync({stdin:{contents:"export {PlanetQuestionMaterials} from './src/pages/Planets/PlanetQuestionMaterials'; export {planetHintContext} from './src/services/planetHints';",resolveDir:path.resolve(__dirname,'..')},bundle:true,platform:'node',format:'cjs',jsx:'automatic',packages:'external',loader:{'.css':'empty'},write:false}).outputFiles[0].text;const exports={},context={module:{exports},exports,require,URL};vm.runInNewContext(code,context);const {PlanetQuestionMaterials,planetHintContext}=context.module.exports;
 const d=diverseFixture(),q={...d.regions[0].questions[0],explanation:'SECRET_EXPLANATION',practiceResearch:{status:'grounded',sources:[{id:'local',title:'本题网页',url:'https://example.org/local',snippet:'一个整体平均分成四份。'}]},materials:{links:[{sourceId:'local',label:'观察平均分',excerpt:'平均分成四份'}],diagram:{title:'四份中的一份',description:'四个等大的格子，第一个为薄荷色。',elements:[{kind:'rect',x:30,y:30,width:100,height:100,tone:'mint'},{kind:'polyline',points:[{x:30,y:160},{x:130,y:160},{x:130,y:260}],closed:true,tone:'ink'},{kind:'line',x1:160,y1:30,x2:200,y2:130,arrow:true,tone:'gold'},{kind:'text',x:220,y:200,text:'<script>x</script>',size:'normal',align:'middle',tone:'ink'}]}}};
 const html=renderToStaticMarkup(React.createElement(PlanetQuestionMaterials,{question:q,draft:d}));assert.match(html,/https:\/\/example.org\/local/);assert.match(html,/noopener noreferrer/);assert.match(html,/viewBox="0 0 600 360"/);assert.match(html,/<polygon[^>]*fill="none"/);assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>/);assert.match(html,/图示文字说明/);const hint=planetHintContext(d,d.regions[0],q,'怎样观察？');assert.equal(JSON.parse(hint.sources[1].text).diagram.elements[2].arrow,true);assert.doesNotMatch(JSON.stringify(hint),/SECRET_|answerIndex|referenceAnswer|rubric/);
 assert.equal(renderToStaticMarkup(React.createElement(PlanetQuestionMaterials,{question:d.regions[0].questions[0],draft:d})), '');
 const dense={...q,materials:{diagram:{title:'折线观察',description:'多组折线用于检查材料传输上限。',elements:Array.from({length:32},()=>({kind:'polyline',tone:'mint',points:Array.from({length:12},(_,i)=>({x:100.12345678901234+i,y:100.12345678901234+i}))}))}}};const denseHint=planetHintContext(d,d.regions[0],dense,'观察线段');assert.ok(denseHint.sources.length<=36);assert.ok(denseHint.sources.every(source=>source.text.length<=6000));assert.ok(denseHint.sources.reduce((sum,source)=>sum+source.text.length,0)<=50000);assert.equal(denseHint.sources.slice(2).length,32);
});

const workProgress=(revision=0,kind='planet')=>({kind,revision,startedAt:'2026-11-28T12:00:00Z',updatedAt:'2026-11-28T12:00:02Z',steps:[{id:'research',state:'completed',activity:'searching'},{id:'compose',state:'running',activity:'drafting'},{id:'review',state:'pending'}]});

test('progress contract rejects unknown stages, states and duplicate milestones without changing drafts',()=>{
 const h=harness(),valid=workProgress();
 assert.equal(h.parsePlanetWorkProgress(valid).revision,0);
 for(const invalid of [{...valid,revision:-1},{...valid,startedAt:'invalid'},{...valid,steps:[]},{...valid,steps:[{id:'timer',state:'completed'}]},{...valid,steps:[{id:'compose',state:'guessed'}]},{...valid,steps:[{id:'compose',state:'running',activity:'secret provider message'}]},{...valid,steps:[valid.steps[0],valid.steps[0]]}])assert.equal(h.parsePlanetWorkProgress(invalid),undefined);
 const sanitized=h.parsePlanetWorkProgress({...valid,secret:'not part of contract',steps:[{...valid.steps[0],message:'not part of contract'}]});
 assert.equal(sanitized.secret,undefined);assert.equal(sanitized.steps[0].message,undefined);
});

test('progress callbacks follow only newer service revisions; polling and time do not advance stages',async()=>{
 const h=harness();h.guest(false);const received=[];let polls=0;
 h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);
 h.setFetch(async url=>{
  if(url.endsWith('/generate'))return response({jobId:'staged',status:'RUNNING',progress:workProgress(2)},202);
  polls++;if(polls===1)return response({status:'RUNNING',progress:workProgress(1)});
  if(polls===2)return response({status:'RUNNING',progress:workProgress(2)});
  return response({status:'SUCCEEDED',...fixture(),progress:{...workProgress(3),steps:[{id:'research',state:'completed'},{id:'compose',state:'completed'},{id:'review',state:'completed'}]}});
 });
 await h.planetAPI.generate({subject:'天文学'},undefined,p=>received.push(p));
 assert.deepEqual(received.map(p=>p.revision),[2,3]);assert.equal(received[0].steps.filter(s=>s.state==='completed').length,1);
 const legacy=[];h.setFetch(async()=>response(fixture()));await h.planetAPI.generate({subject:'天文学'},undefined,p=>legacy.push(p));assert.equal(legacy.length,0);
});

test('regeneration forwards actual skipped artwork progress and shared course list refreshes after saved changes',async()=>{
 const h=harness();h.account();const generated=fixture();let planet={id:generated.draft.id,courseId:'shared-course',draft:generated.draft,progress:h.emptyPlanetProgress(),createdAt:generated.draft.generatedBy.at,updatedAt:generated.draft.generatedBy.at};let listCalls=0,changes=0;const events=[];
 h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);
 const unsubscribe=h.subscribePlanetChanges(()=>changes++);
 h.setFetch(async url=>{
  if(url.endsWith('/regenerate'))return response({jobId:'redraw',status:'RUNNING',progress:workProgress(1,'artwork')},202);
  if(url.includes('/generation-jobs/')){planet={...planet,draft:{...planet.draft,artwork:{status:'generated',url:'https://images.example.org/new-planet.png',prompt:'synthetic fixture only'}}};return response({status:'SUCCEEDED',planet,progress:{...workProgress(2,'artwork'),steps:[{id:'visual_prepare',state:'completed'},{id:'artwork',state:'completed'},{id:'finalize',state:'completed'}]}});}
  listCalls++;return response({planets:[planet]});
 });
 await Promise.all([h.planetAPI.list(),h.planetAPI.list()]);assert.equal(listCalls,1);
 const result=await h.planetAPI.regenerate(planet.id,'artwork','synthetic test only','redraw',undefined,undefined,p=>events.push(p));
 assert.equal(events.length,2);assert.equal(changes,1);assert.equal(result.draft.artwork.url,'https://images.example.org/new-planet.png');
 const listed=await h.planetAPI.list();assert.equal(listCalls,2);assert.equal(listed[0].draft.artwork.url,result.draft.artwork.url);
 const skipped={...workProgress(3,'artwork'),steps:[{id:'artwork',state:'skipped',activity:'unavailable'},{id:'finalize',state:'completed'}]};assert.equal(h.parsePlanetWorkProgress(skipped).steps.filter(s=>s.state==='completed').length,1);
 unsubscribe();
});


test('generation HTTP failures use safe structured reason and stage, never raw provider details',async()=>{
 const h=harness();h.guest(false);h.setFetch(async()=>response({code:'CONTENT_REVIEW_UNAVAILABLE',error:'SECRET_RAW_ERROR',failure:{code:'TIMEOUT',stage:'review',message:'SECRET_RAW_MESSAGE',suggestion:'SECRET_RAW_SUGGESTION',category:'configuration'},diagnostic:{message:'SECRET_DIAGNOSTIC'}},503));
 await assert.rejects(()=>h.planetAPI.generate({subject:'测试主题'}),error=>{assert.match(error.message,/内容核对.*超时/);assert.doesNotMatch(error.message,/SECRET|配置|答案.*错误/);return true;});
 assert.equal((await h.planetAPI.list()).length,0);
});

test('specific source, review, format, image and network reasons survive both HTTP and job failure responses',async()=>{
 const h=harness();h.guest(false);h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);
 const cases=[
  ['RESEARCH_INSUFFICIENT','research',/资料检索：.*检索资料不足/],
  ['RESEARCH_UNAVAILABLE','research',/资料检索：.*资料服务未能完成本次检索/],
  ['CONTENT_REVIEW_FAILED','review',/内容核对：.*答案、解释或依据仍未通过核对/],
  ['CONTENT_REVIEW_INVALID','review',/内容核对：.*审核结果的格式或证据引用未通过检查/],
  ['INVALID_RESPONSE','compose',/内容生成：.*模型没有返回可用的完整结果/],
  ['VISUAL_DESIGN_INVALID','visual_prepare',/形象资料与设计：.*形象设计或引用不完整/],
  ['VISUAL_RESEARCH_UNAVAILABLE','visual_prepare',/形象资料与设计：.*可用形象资料/],
  ['TIMEOUT','artwork',/形象绘制：.*等待服务响应超时/],
  ['NETWORK','research',/资料检索：.*未能连接到模型服务/],
 ];
 for(const mode of ['http','job'])for(const [code,stage,expected] of cases){
  const failure={code:'MODEL_FAILED',error:'SECRET_PROVIDER_DETAIL',failure:{code,stage,message:'SECRET_RAW_MESSAGE',suggestion:'SECRET_RAW_SUGGESTION'},diagnostic:{reason:'SECRET_DIAGNOSTIC'}};
  h.setFetch(async url=>mode==='http'?response(failure,502):url.endsWith('/generate')?response({jobId:'specific-reason',status:'RUNNING'},202):response({...failure,jobId:'specific-reason',status:'FAILED'}));
  await assert.rejects(()=>h.planetAPI.generate({subject:'待验证主题'}),error=>{
   assert.equal(error.code,code,mode);assert.equal(error.failure.stage,stage,mode);assert.match(error.message,expected,mode);assert.doesNotMatch(error.message,/SECRET|服务未返回可确认的具体原因/);return true;
  });
 }
 assert.equal(h.getGuestWorkspace().courses.length,0);
});

test('safe detailed reasons remain visible and retained across HTTP, job and regeneration failures',async()=>{
 const h=harness();h.account();h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);
 const cases=[
  ['CONTENT_REVIEW_FAILED','review','ANSWER_EXPLANATION_CONFLICT',/参考答案与解析或可核对的依据不一致/],
  ['INVALID_PLANET','compose','GRAPH_INVALID',/知识图谱中的知识点或连接有误/],
  ['CONTENT_REVIEW_INVALID','review','REVIEW_QUOTE_MISMATCH',/审核引用未能逐字对应到实际材料/],
  ['VISUAL_DESIGN_INVALID','visual_prepare','VISUAL_SUBJECT_UNGROUNDED',/主要事物的形象依据未能对应到实际检索资料/],
 ];
 for(const mode of ['http','job','regeneration'])for(const [code,stage,reason,expected] of cases){
  const payload={code:'MODEL_FAILED',error:'SECRET_RAW_ERROR',failure:{code,stage,reasons:[reason,'SECRET_UNKNOWN_REASON','UNIT_MISMATCH'],message:'SECRET_RAW_MESSAGE'}};
  // UNIT_MISMATCH is valid only for content review; unrelated codes must discard it.
  const retained=code==='CONTENT_REVIEW_FAILED'?[reason,'UNIT_MISMATCH']:[reason];
  h.setFetch(async url=>mode==='http'?response(payload,422):url.includes('/generation-jobs/')?response({...payload,jobId:'detailed',status:'FAILED'}):response({jobId:'detailed',status:'RUNNING'},202));
  const call=mode==='regeneration'?()=>h.planetAPI.regenerate('saved','artwork','合成检查','detailed-request'):()=>h.planetAPI.generate({subject:'合成检查'});
  await assert.rejects(call,error=>{assert.equal(error.code,code);assert.deepEqual(Array.from(error.failure.reasons),retained);assert.match(error.message,expected);assert.doesNotMatch(error.message,/SECRET/);return true;});
 }
});

test('structured detailed failure takes precedence over legacy top-level aliases',async()=>{
 const h=harness();h.account();
 for(const legacy of ['INSUFFICIENT_RESEARCH','UNAUTHORIZED']){
  h.setFetch(async()=>response({code:legacy,failure:{code:'CONTENT_REVIEW_FAILED',stage:'review',reasons:['ORDER_BASIS_MISSING','ORDER_BASIS_MISSING','ORDER_NOT_UNIQUE','UNIT_MISMATCH','SOURCE_SUPPORT_MISSING','SECRET']},error:'SECRET'},422));
  await assert.rejects(()=>h.planetAPI.generate({subject:'合成检查'}),error=>{
   assert.equal(error.code,'CONTENT_REVIEW_FAILED');assert.deepEqual(Array.from(error.failure.reasons),['ORDER_BASIS_MISSING','ORDER_NOT_UNIQUE','UNIT_MISMATCH']);assert.match(error.message,/排序题缺少.*排序依据存在并列.*单位不一致/);assert.doesNotMatch(error.message,/检索资料不足|登录已失效|SECRET|部分内容缺少/);return true;
  });
 }
 h.setFetch(async()=>response({code:'INSUFFICIENT_RESEARCH',failure:{stage:'research'},error:'SECRET'},422));
 await assert.rejects(()=>h.planetAPI.generate({subject:'合成检查'}),/资料检索：.*检索资料不足/);
});

test('poll failures distinguish review format from content errors and preserve the last genuine progress',async()=>{
 const h=harness();h.guest(false);h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);const updates=[];
 h.setFetch(async url=>url.endsWith('/generate')?response({jobId:'failure-format',status:'RUNNING',progress:workProgress(1)},202):response({jobId:'failure-format',status:'FAILED',code:'CONTENT_REVIEW_INVALID',failure:{code:'CONTENT_REVIEW_INVALID',stage:'review'},progress:{...workProgress(2),steps:[{id:'compose',state:'completed'},{id:'review',state:'failed'}]}}));
 await assert.rejects(()=>h.planetAPI.generate({subject:'测试主题'},undefined,p=>updates.push(p)),/内容核对.*审核结果的格式或证据引用未通过检查/);
 assert.equal(updates.at(-1).steps.at(-1).state,'failed');assert.equal(updates.at(-1).steps.filter(s=>s.state==='completed').length,1);
 h.setFetch(async()=>response({code:'CONTENT_REVIEW_FAILED'},422));await assert.rejects(()=>h.planetAPI.generate({subject:'测试主题'}),/答案、解释或依据仍未通过核对/);
});

test('unknown status and raw text do not become an invented quota or credential diagnosis',async()=>{
 const h=harness();h.guest(false);h.setFetch(async()=>response({error:'余额不足 SECRET_KEY http://internal-service',message:'api-key rejected',diagnostic:{reason:'quota'}},429));
 await assert.rejects(()=>h.planetAPI.generate({subject:'测试主题'}),error=>{assert.match(error.message,/服务未返回可确认的具体原因/);assert.doesNotMatch(error.message,/余额|配额|密钥|SECRET|internal|频繁/);return true;});
 h.setFetch(async()=>{throw new TypeError('SECRET_NETWORK_DETAIL');});await assert.rejects(()=>h.planetAPI.generate({subject:'测试主题'}),error=>{assert.match(error.message,/本机暂时未能连接.*状态尚不能确认/);assert.doesNotMatch(error.message,/SECRET|模型.*超时/);return true;});
});

test('question, artwork and similar regeneration use the same safe polling failure contract',async()=>{
 const h=harness();h.account();h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);
 for(const kind of ['question','artwork','similar']){h.setFetch(async url=>url.endsWith('/regenerate')?response({jobId:kind,status:'RUNNING'},202):response({jobId:kind,status:'FAILED',code:'MODEL_FAILED',failure:{code:'PROVIDER_LIMIT',stage:kind==='artwork'?'artwork':'compose',message:'SECRET_PROVIDER_TEXT'}}));await assert.rejects(()=>h.planetAPI.regenerate('existing',kind,'测试要求','request-'+kind,'question'),error=>{assert.match(error.message,/模型服务限制了这次请求/);assert.doesNotMatch(error.message,/SECRET/);return true;});}
});

test('successful generation with an artwork warning remains confirmable without changing signed content or saved format',async()=>{
 const h=harness();h.guest(false);const generated=fixture();generated.draft.artwork={status:'fallback',prompt:'测试默认形象'};h.setFetch(async()=>response({...generated,warnings:[{code:'TIMEOUT',stage:'artwork',message:'SECRET_IMAGE_PROVIDER'}]}));
 const result=await h.planetAPI.generate({subject:'天文学'});assert.equal(result.warnings[0].code,'TIMEOUT');assert.match(result.warnings[0].message,/超时/);assert.doesNotMatch(JSON.stringify(result),/SECRET/);assert.equal(JSON.stringify(result.draft),JSON.stringify(h.validatePlanetDraft(generated.draft)));
 const record=await h.planetAPI.confirm(result,'warning-confirm');assert.equal(record.warnings,undefined);assert.equal(record.draft.warnings,undefined);const repeated=await h.planetAPI.confirm({...result,warnings:[]},'warning-confirm');assert.equal(repeated.id,record.id);
 h.account();let sent;h.setFetch(async(_url,options)=>{sent=JSON.parse(options.body);return response({planet:record});});await h.planetAPI.confirm(result,'account-confirm');assert.equal(sent.warnings,undefined);assert.equal(sent.draftToken,generated.draftToken);
});

test('detailed image warnings survive initial and preview state while remaining outside signed draft and confirm input',async()=>{
 const h=harness();h.account();const generated=fixture();generated.draft=h.validatePlanetDraft(generated.draft);const original=JSON.stringify(generated.draft);
 const warning={code:'VISUAL_DESIGN_INVALID',stage:'visual_prepare',reasons:['VISUAL_SUBJECT_MISSING','SECRET_UNKNOWN','GRAPH_INVALID'],message:'SECRET_RAW_MESSAGE'};
 h.setFetch(async()=>response({...generated,warnings:[warning]}));
 const initial=await h.planetAPI.generate({subject:'合成检查'});
 assert.deepEqual(Array.from(initial.warnings[0].reasons),['VISUAL_SUBJECT_MISSING']);assert.match(initial.warnings[0].message,/没有明确关键词对应的主要事物/);assert.doesNotMatch(JSON.stringify(initial),/SECRET|GRAPH_INVALID/);
 let sent;
 h.setFetch(async(_url,options)=>{sent=JSON.parse(options.body);return response({...generated,warnings:[warning]});});
 const adjusted=await h.planetAPI.regeneratePreview(initial,'artwork','合成检查','preview-warning');
 assert.deepEqual(Array.from(adjusted.warnings[0].reasons),['VISUAL_SUBJECT_MISSING']);assert.equal(sent.warnings,undefined);assert.equal(JSON.stringify(adjusted.draft),original);
 h.setFetch(async(_url,options)=>{sent=JSON.parse(options.body);return response({planet:{id:generated.draft.id,draft:generated.draft}});});
 await h.planetAPI.confirm(adjusted,'confirm-warning');assert.equal(sent.warnings,undefined);assert.equal(sent.draft.reasons,undefined);assert.equal(sent.draftToken,generated.draftToken);assert.equal(JSON.stringify(sent.draft),original);
});


test('client request timeout reports only the local wait and does not declare server failure',async()=>{
 const h=harness();h.guest(false);h.setFetch(async()=>{throw new DOMException('SECRET_ABORT_DETAIL','TimeoutError');});
 await assert.rejects(()=>h.planetAPI.generate({subject:'保留的主题'}),error=>{assert.match(error.message,/本次等待已结束.*尚不能确认后台任务/);assert.doesNotMatch(error.message,/模型服务|生成已停止|SECRET/);return true;});
});


test('existing answer and saved-record errors keep their own meaning instead of generation failure',async()=>{
 const h=harness();h.account();for(const [code,expected] of [['ANSWER_LIMIT',/作答记录.*上限/],['INVALID_ANSWER',/答案.*格式或选项/]]){h.setFetch(async()=>response({code,error:'SECRET_ORIGINAL'},400));await assert.rejects(()=>h.planetAPI.answer('existing','question',0,'request-'+code),error=>{assert.match(error.message,expected);assert.doesNotMatch(error.message,/生成未完成|SECRET/);return true;});}h.setFetch(async()=>response({code:'INVALID_PLANET_RECORD'},500));await assert.rejects(()=>h.planetAPI.get('existing'),/已保存的星球记录未通过完整性检查/);
});


test('legacy authentication rejection remains actionable without exposing raw errors',async()=>{
 const h=harness();h.account();h.setFetch(async()=>response({error:'SECRET_TOKEN_DETAIL'},401));await assert.rejects(()=>h.planetAPI.get('existing'),/登录状态未获验证.*重新登录/);
 h.setFetch(async()=>response({failure:{code:'PROVIDER_AUTH',stage:'compose'},error:'SECRET_PROVIDER_DETAIL'},401));await assert.rejects(()=>h.planetAPI.generate({subject:'主题'}),/内容生成.*模型服务拒绝/);
});


test('recovery accepts only public links and preserves explicit interpretation without selecting a sports meaning',()=>{
 const h=harness();
 assert.equal(h.recoveryFromFields({meaning:'',learning:'',links:''}),undefined);
 const value=h.recoveryFromFields({meaning:' 团队飞盘 ',learning:' 入门规则 ',links:'https://wfdf.sport/rules/#one\nhttps://wfdf.sport/rules/'});
 assert.equal(value.clarification,'主题含义：团队飞盘\n想学内容：入门规则');assert.deepEqual(Array.from(value.anchorUrls),['https://wfdf.sport/rules']);
 assert.equal(h.recoveryFieldsFromInput(value).meaning,'团队飞盘');assert.equal(h.recoveryFieldsFromInput(value).learning,'入门规则');
 const learning=h.recoveryFromFields({meaning:'',learning:'掷准计分',links:''});assert.equal(h.recoveryFieldsFromInput(learning).learning,'掷准计分');
 for(const url of ['javascript:alert(1)','file:///C:/private','https://localhost/a','http://127.0.0.1/a','http://0x7f000001','http://[::1]/','https://a.internal/a','https://me:secret@example.com/'])assert.throws(()=>h.normalizePlanetRecovery({clarification:'',anchorUrls:[url]}),/公开网页/,url);
 assert.throws(()=>h.normalizePlanetRecovery({clarification:'x'.repeat(1201),anchorUrls:[]}),/1200/);
 assert.throws(()=>h.normalizePlanetRecovery({clarification:'',anchorUrls:['https://example.org/'+ 'a'.repeat(300)]}),/300 字符/);
 assert.throws(()=>h.normalizePlanetRecovery({clarification:'',anchorUrls:['https://example.org/'+ '学'.repeat(40)]}),/300 字符/);
 assert.throws(()=>h.normalizePlanetRecovery({clarification:'',anchorUrls:Array(4).fill('https://example.com/')}),/3 条/);
});

test('initial recovery is an explicit new search preserving the selected topic, context and volume',async()=>{
 const h=harness();h.guest(false);const requests=[];h.setFetch(async(url,options)=>{requests.push({url,body:JSON.parse(options.body)});return response(fixture('飞盘'));});
 await h.planetAPI.generate({subject:'飞盘',level:'初学者',goal:'入门',contextMode:'auto',questionCount:12,recovery:{clarification:'团队飞盘，先学无接触与换权',anchorUrls:['https://wfdf.sport/']}});
 assert.match(requests[0].url,/\/generate$/);assert.equal(requests[0].body.subject,'飞盘');assert.equal(requests[0].body.questionCount,12);assert.equal(requests[0].body.contextMode,'auto');assert.equal(requests[0].body.recovery.clarification,'团队飞盘，先学无接触与换权');assert.equal(requests[0].body.resumeJobId,undefined);assert.equal(h.getGuestWorkspace().courses.length,0);
 h.setFetch(()=>{throw new Error('Should not send invalid recovery');});await assert.rejects(()=>h.planetAPI.generate({subject:'飞盘',recovery:{clarification:'',anchorUrls:['http://127.0.0.1']}}),/公开网页/);
});
const reportFixture=(body,id='pr-test')=>({id,subject:body.subject,level:body.level,goal:body.goal,contextMode:body.contextMode,questionCount:body.questionCount,...(body.recovery?{recovery:body.recovery}:{}),failure:{code:body.failure?.code||'CONTENT_REVIEW_FAILED',stage:'review',reasons:['ANSWER_EXPLANATION_CONFLICT'],message:'untrusted private details'},createdAt:'2026-11-30T01:00:00Z',status:'recorded'});
const reportInput={subject:'飞盘',level:'初学者',goal:'规则入门',contextMode:'auto',questionCount:12};

test('support reports strip credentials and raw failure content; server acknowledgement alone returns a recorded result',async()=>{
 const h=harness();h.account();let sent;
 h.setFetch(async(url,options)=>{sent={url,options,body:JSON.parse(options.body)};return response({report:reportFixture(sent.body)});});
 const report=await h.planetAPI.reportGeneration({...reportInput,credentials:{apiKey:'fixture-secret'},providerId:'private-provider',recovery:{clarification:'团队飞盘',anchorUrls:['https://wfdf.sport/']}},{code:'CONTENT_REVIEW_FAILED',stage:'review',reasons:['ANSWER_EXPLANATION_CONFLICT','untrusted'],message:'fixture-secret'},'report-request-1');
 assert.match(sent.url,/generation-reports$/);assert.equal(sent.options.headers.Authorization,'Bearer verified-account-a');assert.equal(sent.options.headers['X-Planet-Report-Key'],undefined);
 assert.equal(sent.body.credentials,undefined);assert.equal(sent.body.providerId,undefined);assert.equal(sent.body.failure.message,undefined);assert.deepEqual(sent.body.failure.reasons,['ANSWER_EXPLANATION_CONFLICT']);assert.equal(report.status,'recorded');assert.match(report.failure.message,/参考答案与解析/);assert.doesNotMatch(JSON.stringify(report),/untrusted|fixture-secret/);
 h.setFetch(async()=>response({report:{...reportFixture(sent.body),status:'pending'}}));await assert.rejects(()=>h.planetAPI.reportGeneration(reportInput,report.failure,'report-request-2'),/无法读取/);
 h.setFetch(async()=>response({code:'PROVIDER_ERROR',error:'private response'},503));await assert.rejects(()=>h.planetAPI.reportGeneration(reportInput,report.failure,'report-request-2'),/具体原因尚不能确定/);
});

test('guest report identity is shared only within this memory session, rotated on switch and absent for accounts',async()=>{
 const h=harness();h.guest(false);const keys=[];
 h.setFetch(async(url,options)=>{keys.push(options.headers['X-Planet-Report-Key']);return response(options.body?{report:reportFixture(JSON.parse(options.body))}:{reports:[]});});
 await h.planetAPI.generationReports();await h.planetAPI.reportGeneration(reportInput,{code:'CLIENT_NETWORK'},'request-guest1');assert.match(keys[0],/^[a-f0-9]{32,128}$/);assert.equal(keys[0],keys[1]);assert.equal(h.context.localStorage.getItem('X-Planet-Report-Key'),null);
 h.guest(false);await h.planetAPI.generationReports();assert.notEqual(keys[0],keys[2]);h.account();await h.planetAPI.generationReports();assert.equal(keys[3],undefined);
});

test('late report list and acknowledgement cannot cross a changed guest identity',async()=>{
 for(const method of ['generationReports','reportGeneration']){const h=harness();h.guest(false);let finish;h.setFetch(()=>new Promise(resolve=>finish=resolve));const pending=method==='generationReports'?h.planetAPI.generationReports():h.planetAPI.reportGeneration(reportInput,{code:'MODEL_FAILED'},'request-late');h.guest(false);finish(response(method==='generationReports'?{reports:[reportFixture(reportInput)]}:{report:reportFixture(reportInput)}));await assert.rejects(()=>pending,/学习空间已切换/);assert.equal(h.getGuestWorkspace().courses.length,0);}
});

test('saved reports remain distinct from planets and use only safe stored reasons',async()=>{
 const h=harness();h.guest(false);h.setFetch(async()=>response({reports:[reportFixture(reportInput)]}));const reports=await h.planetAPI.generationReports();assert.equal(reports.length,1);assert.equal(reports[0].status,'recorded');assert.doesNotMatch(reports[0].failure.message,/untrusted/);assert.equal((await h.planetAPI.list()).length,0);assert.equal(h.getGuestWorkspace().courses.length,0);
});

test('recovery routes preserve confirmed causes and keep local connection state distinct from provider failure',async()=>{
 const h=harness();assert.equal(h.recoveryRoute(h.planetFailure({code:'CLIENT_TIMEOUT'})).title,'网络或检索暂不可用');assert.equal(h.recoveryRoute(h.planetFailure({code:'RESEARCH_INSUFFICIENT'})).title,'暂未生成可用内容');assert.equal(h.recoveryRoute(h.planetFailure({code:'CONTENT_REVIEW_INVALID'})).title,'生成内容需要核对');assert.equal(h.recoveryRoute(h.planetFailure({code:'INVALID_PLANET'})).title,'暂未生成可用内容');
 assert.equal(h.recoveryRoute(h.planetFailure({code:'NOT_CONFIGURED'})).target,'model');assert.equal(h.recoveryRoute(h.planetFailure({code:'AUTH_REQUIRED'})).target,'login');assert.equal(h.recoveryRoute(h.planetFailure({code:'VALIDATION'})).target,'input');
 h.guest(false);h.setFetch(async()=>{throw new Error('secret provider dump');});await assert.rejects(()=>h.planetAPI.generate({subject:'飞盘'}),error=>{assert.equal(error.failure.code,'CLIENT_NETWORK');assert.doesNotMatch(error.message,/secret|模型服务/);return true;});
});
