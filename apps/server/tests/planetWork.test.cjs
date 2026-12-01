const {test}=require('node:test');
const assert=require('node:assert/strict');
const {PlanetWorkTracker,runWithPlanetWork,planetStep,planetWorkStep}=require('../src/learning/planetWork');
const {planetSubstage}=require('../src/learning/planetWork');
const {parsePlanetWorkProgress}=require('@keling/shared');

test('substage revisions preserve activity, validate ownership and freeze terminal states',async()=>{
 const events=[],tracker=new PlanetWorkTracker('planet',true,p=>events.push(p));
 await runWithPlanetWork(tracker,async()=>{planetStep('research','running','searching');planetSubstage('research_queries');planetSubstage('research_search');planetSubstage('research_search');});
 assert.equal(events.length,3);assert.equal(tracker.snapshot().steps[0].activity,'searching');
 tracker.update('research','running',undefined,'visual_prepare_search');assert.equal(events.length,3);
 tracker.update('research','completed');const complete=tracker.snapshot();tracker.update('research','running',undefined,'research_merge');assert.deepEqual(tracker.snapshot(),complete);
 tracker.update('compose','running','drafting','compose_request');const failed=tracker.finish(false);assert.equal(failed.steps[1].substage,'compose_request');tracker.update('compose','running','repairing','compose_repair');assert.deepEqual(tracker.snapshot(),failed);
 const old=structuredClone(complete);old.steps[0].substage='future_key';assert.equal(parsePlanetWorkProgress(old).steps[0].substage,undefined);old.steps[0].substage='visual_prepare_search';assert.equal(parsePlanetWorkProgress(old).steps[0].substage,undefined);old.steps[0].substage='research_search';assert.equal(parsePlanetWorkProgress(old).steps[0].substage,'research_search');
});

test('real research function reports observable boundaries and visual research stays in its own stage',async()=>{
 const {researchTopic}=require('../src/learning/topicResearch');
 const input={subject:'test',level:'入门',goal:'',contextMode:'general'};
 const events=[],tracker=new PlanetWorkTracker('planet',true,p=>events.push(p));let release;
 const gate=new Promise(resolve=>{release=resolve;});
 const operation=runWithPlanetWork(tracker,async()=>{planetStep('research','completed','reusing_evidence');planetStep('visual_prepare','running','visual_search');return researchTopic({...input,purpose:'artwork'},new AbortController().signal,async()=>{await gate;return {results:[1,2].map(i=>({title:'合成来源'+i,url:'https://example.org/'+i,summary:'这是测试用的真实返回形状，不是实际模型结果；摘要供来源去重及排序核验。'}))};});});
 await Promise.resolve();assert.equal(tracker.snapshot().steps.find(s=>s.id==='visual_prepare').substage,'visual_prepare_search');
 assert.equal(tracker.snapshot().steps[0].substage,undefined);
 release();const result=await operation;assert.equal(result.status,'grounded');
 const observed=events.map(p=>p.steps.find(s=>s.id==='visual_prepare').substage).filter(Boolean);
 for(const key of ['queries','search','normalize','merge','assess'])assert.ok(observed.includes('visual_prepare_'+key));
 assert.equal(tracker.snapshot().steps[0].activity,'reusing_evidence');
});

test('work milestones describe awaited completion and isolate simultaneous requests',async()=>{
 const events=[],a=new PlanetWorkTracker('planet',true,p=>events.push(p)),b=new PlanetWorkTracker('question',false,()=>{});let release;
 const pending=runWithPlanetWork(a,()=>planetWorkStep('research','searching',()=>new Promise(resolve=>{release=resolve;})));
 await runWithPlanetWork(b,async()=>{planetStep('compose','running','drafting');});
 assert.equal(a.snapshot().steps[0].state,'running');assert.equal(b.snapshot().steps[0].state,'pending');assert.equal(a.snapshot().steps[1].state,'pending');
 release('searched');assert.equal(await pending,'searched');assert.equal(a.snapshot().steps[0].state,'completed');assert.deepEqual(events.map(p=>p.revision),[1,2]);
 events[0].steps[0].state='failed';assert.equal(a.snapshot().steps[0].state,'completed');
});

test('final results are silent and late callbacks cannot overwrite failed or successful jobs',()=>{
 const events=[],tracker=new PlanetWorkTracker('artwork',true,p=>events.push(p));tracker.update('visual_prepare','running','visual_search');tracker.update('visual_prepare','completed');tracker.update('artwork','running','rendering');
 const failed=tracker.finish(false),count=events.length;assert.equal(failed.steps.find(s=>s.id==='artwork').state,'failed');assert.notEqual(failed.steps.find(s=>s.id==='finalize').state,'completed');tracker.update('artwork','completed');assert.deepEqual(tracker.snapshot(),failed);assert.equal(events.length,count);
 const cached=new PlanetWorkTracker('question',false,()=>assert.fail('finish must be atomic with terminal job persistence'));const result=cached.finish(true);assert.ok(result.steps.slice(0,-1).every(s=>s.state==='skipped'));assert.equal(result.steps.at(-1).state,'completed');
 const persistenceFailure=cached.finish(false);assert.equal(persistenceFailure.steps.at(-1).state,'failed');assert.ok(persistenceFailure.revision>result.revision);
});
