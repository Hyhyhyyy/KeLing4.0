const {test}=require('node:test');const assert=require('node:assert/strict');const harness=require('./expeditionHarness.cjs');
const response=data=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
function material(text='原始资料'){return {title:'资料标题',sourceName:'手动',format:'TEXT',content:text,contentHash:require('node:crypto').createHash('sha256').update(text).digest('hex'),spans:[{ordinal:0,startUtf16:0,endUtf16:text.length,page:null,paragraphIndex:0,heading:'规则标题',textHash:'a'.repeat(64)}],warnings:[],parserVersion:'test',parseStatus:'READY'};}
const input=parsed=>({title:parsed.title,sourceName:parsed.sourceName,format:parsed.format,text:parsed.content});
const schedule=()=>({method:'CONSTRAINT_SCHEDULER',timezone:'Asia/Shanghai',tasks:[{title:'遍历练习',minutes:25,date:'2099-01-01',startTime:'18:30',scheduledAt:'2099-01-01T10:30:00.000Z'}],unallocated:[],diff:{added:1,changed:0,deleted:0,retainedExisting:0},warnings:[],note:'synthetic transport fixture'});
const request={startDate:'2099-01-01',examDate:'2099-01-02',dailyMinutes:50,dayStart:'18:30',dayEnd:'21:00',rest:[],excludedDates:[],units:[{title:'遍历练习',minutes:25}]};
test('public material tutor sends only reviewed source snippets without requiring a personal key',async()=>{
 const h=harness(),scope=h.guest(),course=h.getGuestWorkspace().courses[0].id,p=material('来自实际预览的原文');const saved=await h.saveLearningMaterial(scope,course,input(p),p,'tutor-source'),sources=await h.previewTutorSources(scope,course,[saved.id],'问题');
 h.setFetch(async(url,options)=>{if(url.endsWith('/catalog'))return response({providers:[{id:'public',configured:true,chatModels:['agentarts-chat']}]});assert.equal(url,'/api/trial/workspace/chat');assert.equal(options.headers.Authorization,undefined);const body=JSON.parse(options.body);assert.equal(body.credentials,undefined);assert.equal(body.model,'agentarts-chat');assert.equal(body.retrievalMode,'selected');assert.equal(body.sources[0].text,'来自实际预览的原文');return response({answer:'Synthetic source-based response'});});
 const result=await h.askMaterialTutor(scope,course,[saved.id],'问题',sources);assert.equal(result.answer,'Synthetic source-based response');assert.equal(result.sources[0].contentHash,p.contentHash);
});
test('material replacement during generation rejects the otherwise successful AI answer',async()=>{
 const h=harness(),scope=h.guest(),course=h.getGuestWorkspace().courses[0].id,p=material();const saved=await h.saveLearningMaterial(scope,course,input(p),p,'source'),sources=await h.previewTutorSources(scope,course,[saved.id],'问题');let complete;
 h.setFetch(async url=>{if(url.endsWith('/catalog'))return response({providers:[{id:'public',configured:true,chatModels:['agentarts-chat']}]});return new Promise(resolve=>{complete=resolve;});});const pending=h.askMaterialTutor(scope,course,[saved.id],'问题',sources),rejected=assert.rejects(pending,/资料已变化/);await new Promise(resolve=>setImmediate(resolve));const changed=material('新的版本');await h.saveLearningMaterial(scope,course,input(changed),changed,'source-new',saved);complete(response({answer:'Old-version response'}));await rejected;
});
test('guest AI planning accepts a material-only course and refuses confirmation after that material changes',async()=>{
 const h=harness(),scope=h.guest(false),course=(await h.handleGuestData('POST','/courses',{name:'英语'})).course.id,p=material('Hello 与日常问候');const saved=await h.saveLearningMaterial(scope,course,input(p),p,'only-material');let captured;
 const date=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Shanghai'});
 h.setFetch(async(url,options)=>{if(url.endsWith('/catalog'))return response({providers:[{id:'public',name:'Public fixture',configured:true,chatModels:['miaoda-chat'],embeddingModels:[]}]});captured=JSON.parse(options.body);return response({result:{summary:'Synthetic source-grounded plan',tasks:[{title:'练习问候',description:'依据原文练习',date,minutes:10,sourceIds:[captured.sources[0].id]}]}});});
 const request={courseId:course,goal:'练习英语问候',examDate:date,dailyMinutes:20,mode:'plan'};
 const run=await h.handleGuestAI('POST','/agent/runs/start',request,{});await new Promise(resolve=>setImmediate(resolve));assert.equal(captured.sources[0].kind,'material');assert.match(captured.sources[0].text,/Hello/);assert.equal(h.getGuestWorkspace().nodes.length,0);
 await h.handleGuestAI('POST',`/agent/runs/${run.id}/confirm`,{},{});assert.equal(h.getGuestWorkspace().tasks.length,1);
 const next=await h.handleGuestAI('POST','/agent/runs/start',request,{});await new Promise(resolve=>setImmediate(resolve));const changed=material('已更新的英语资料');await h.saveLearningMaterial(scope,course,input(changed),changed,'new-only-material',saved);
 await assert.rejects(h.handleGuestAI('POST',`/agent/runs/${next.id}/confirm`,{},{}),error=>error.response.data.code==='CONTEXT_CHANGED');assert.equal(h.getGuestWorkspace().tasks.length,1);
});
test('material operation IDs bind all fields; immutable version replacement invalidates old map and tutor sources',async()=>{
 const h=harness(),scope=h.guest(),course=h.getGuestWorkspace().courses[0].id,p=material();const first=await h.saveLearningMaterial(scope,course,input(p),p,'save-1');
 await assert.rejects(h.saveLearningMaterial(scope,course,{...input(p),title:'different'},p,'save-1'));
 const candidates=await h.proposeMaterialMap(scope,course,[first.id]),sources=await h.previewTutorSources(scope,course,[first.id],'规则是什么');
 const changed=material('新版本资料');await h.saveLearningMaterial(scope,course,input(changed),changed,'save-2',first);
 await assert.rejects(h.confirmMaterialMap(scope,course,candidates,'map-old'));
 await assert.rejects(h.assertTutorSourcesCurrent(scope,course,sources));
 assert.equal((await h.readLearningMaterial(scope,first.id)).content,'原始资料');assert.equal((await h.listLearningMaterials(scope,course)).length,1);
});
test('explicit map confirmation is idempotent, writes original graph nodes and sources, never awards resources',async()=>{
 const h=harness(),scope=h.guest(),course=h.getGuestWorkspace().courses[0].id,p=material();const saved=await h.saveLearningMaterial(scope,course,input(p),p,'save');const candidates=await h.proposeMaterialMap(scope,course,[saved.id]);const before=h.getGuestWorkspace().nodes.length;
 await Promise.all([h.confirmMaterialMap(scope,course,candidates,'confirm'),h.confirmMaterialMap(scope,course,candidates,'confirm')]);assert.equal(h.getGuestWorkspace().nodes.length,before+1);assert.match(h.getGuestWorkspace().nodes.at(-1).description,/来源/);assert.equal(h.getGuestWorkspace().user.crystals,0);
 await h.deleteLearningMaterial(scope,saved.id);await assert.rejects(h.assertTutorSourcesCurrent(scope,course,candidates.map(x=>x.source)));
});
test('late parse or preview responses are rejected when guest identity has changed',async()=>{
 const h=harness(),scope=h.guest();let release;h.setFetch(()=>new Promise(resolve=>{release=resolve;}));const pending=h.parseLearningMaterial(scope,input(material()));const rejected=assert.rejects(pending);h.guest();release(response(material()));await rejected;assert.equal((await h.listLearningMaterials(h.currentExpeditionScope(),h.getGuestWorkspace().courses[0].id)).length,0);
});
test('schedule preview sends no authorization, leaves tasks unchanged until one atomic idempotent confirmation',async()=>{
 const h=harness(),scope=h.guest(),course=h.getGuestWorkspace().courses[0].id;h.setFetch(async(url,options)=>{assert.equal(options.credentials,'omit');assert.equal(options.headers.Authorization,undefined);assert.equal(url,'/api/learning/v1/schedule/preview');return response(schedule());});
 const preview=await h.previewLearningSchedule(scope,course,request);assert.equal(h.getGuestWorkspace().tasks.length,0);const receipt=await h.confirmLearningSchedule(scope,preview.previewId);assert.equal(receipt.added,1);assert.equal((await h.confirmLearningSchedule(scope,preview.previewId)).replayed,true);assert.equal(h.getGuestWorkspace().tasks.length,1);assert.equal(h.getGuestWorkspace().tasks[0].rewards.exp,0);
});
test('schedule refuses changed workspace and validates an entire batch before creating any task',async()=>{
 const h=harness(),scope=h.guest(),course=h.getGuestWorkspace().courses[0].id;h.setFetch(async()=>response(schedule()));const preview=await h.previewLearningSchedule(scope,course,request);
 await h.handleGuestData('POST','/tasks',{title:'新截止任务'});await assert.rejects(h.confirmLearningSchedule(scope,preview.previewId));assert.equal(h.getGuestWorkspace().tasks.length,1);
 const invalid=schedule();invalid.tasks.push({...invalid.tasks[0],title:'invalid',minutes:0});h.setFetch(async()=>response(invalid));const next=await h.previewLearningSchedule(scope,course,request);await assert.rejects(h.confirmLearningSchedule(scope,next.previewId));assert.equal(h.getGuestWorkspace().tasks.length,1);
});
test('explicit course AI preview includes only its current material/learning summary and never a lease credential',async()=>{
 const h=harness(),scope=h.guest(),course=h.getGuestWorkspace().courses[0].id,p=material();await h.saveLearningMaterial(scope,course,input(p),p,'source');
 const other=(await h.handleGuestData('POST','/courses',{name:'另一课程'})).course;const privateMaterial=material('不应跨课程发送的私有资料');await h.saveLearningMaterial(scope,other.id,input(privateMaterial),privateMaterial,'other-source');
 const run=await h.guestExpeditionRequest('POST','/runs',{opId:crypto.randomUUID(),courseId:course,questKind:'EXPLORE',objectiveKey:'bt.bfs.queue',mode:'TRAINING',deviceId:'this-device'});
 const first=await h.handleGuestAI('POST','/ai/context-preview',{kind:'course',id:course},{}),serialized=JSON.stringify(first);
 assert.ok(first.sources.some(source=>source.kind==='material'));assert.ok(first.sources.some(source=>source.kind==='evidence'));assert.equal(serialized.includes(run.writer.token),false);assert.equal(serialized.includes('不应跨课程发送'),false);
 await h.guestExpeditionRequest('POST',`/runs/${run.run.id}/commands`,{opId:crypto.randomUUID(),expectedRevision:run.run.revision,writer:run.writer,action:{type:'HINT'}});
 const second=await h.handleGuestAI('POST','/ai/context-preview',{kind:'course',id:course},{});assert.notEqual(first.fingerprint,second.fingerprint);
 const newer=material('换版后的资料');const old=(await h.listLearningMaterials(scope,course))[0];await h.saveLearningMaterial(scope,course,input(newer),newer,'new-source',old);
 const third=await h.handleGuestAI('POST','/ai/context-preview',{kind:'course',id:course},{});assert.notEqual(second.fingerprint,third.fingerprint);assert.equal(third.sources.filter(source=>source.kind==='material').length,1);
});


function testClock(h,start='2026-11-29T15:59:40.000Z'){
 let wall=Date.parse(start),mono=0;const NativeDate=Date;h.context.Date=class extends NativeDate{constructor(...args){super(...(args.length?args:[wall]));}static now(){return wall;}};h.context.performance={now:()=>mono};return{advance(ms){wall+=ms;mono+=ms;},shiftWall(ms){wall+=ms;}};
}
test('one explicit guest timer survives refresh, pauses without credit, accumulates precise milliseconds across sessions and Beijing midnight',async()=>{
 const h=harness();h.guest();const clock=testClock(h),course=h.getGuestWorkspace().courses[0].id;
 await h.studyTimer.refresh();assert.equal(h.studyTimer.getSnapshot().session,null);
 await h.studyTimer.start(course);clock.advance(40000);await h.studyTimer.action('pause');
 const first=h.studyTimer.getSnapshot().session.id;clock.advance(120000);await h.studyTimer.refresh();assert.equal(h.studyTimer.getSnapshot().session.id,first);assert.equal(h.studyTimer.getSnapshot().session.elapsedMs,40000);
 await h.studyTimer.action('resume');clock.advance(30000);await h.studyTimer.action('stop');await h.studyTimer.action('stop');
 const w=h.getGuestWorkspace();assert.equal(w.timedIntervals.reduce((sum,r)=>sum+r.elapsedMs,0),70000);assert.equal(h.guestTimedMinutes(w),1);assert.deepEqual([...new Set(w.timedIntervals.map(r=>r.day))],['2026-11-29','2026-11-30']);
 await h.studyTimer.start(course);clock.advance(50000);await h.studyTimer.action('stop');assert.equal(h.guestTimedMinutes(w),2);assert.equal((await h.handleGuestData('GET',`/courses/${course}`)).course.studySessionCount,2);
 assert.equal((await h.journeyAPI.calendar('2026-11')).days.find(d=>d.date==='2026-11-30').studyMinutes,1);
});
test('guest simultaneous starts cannot double time, old task completion does not add a second official session, ending guest clears it',async()=>{
 const h=harness();h.guest();const clock=testClock(h),course=h.getGuestWorkspace().courses[0].id;
 const {task}=await h.handleGuestData('POST','/tasks',{title:'同一段计时',courseId:course});await h.studyTimer.start(course,task.id);await assert.rejects(()=>h.studyTimer.start(course));clock.advance(65000);await h.studyTimer.action('stop');
 await h.handleGuestData('POST',`/tasks/${task.id}/complete`,{actualMinutes:0});const saved=(await h.handleGuestData('GET',`/courses/${course}`)).course;assert.equal(saved.totalStudyMinutes,1);assert.equal(saved.studySessionCount,1);
 h.guest(false);await h.studyTimer.refresh();assert.equal(h.studyTimer.getSnapshot().session,null);assert.equal(h.guestTimedMinutes(h.getGuestWorkspace()),0);
});
test('device wall-clock changes do not inflate active guest time',async()=>{
 const h=harness();h.guest();const clock=testClock(h);await h.studyTimer.start(h.getGuestWorkspace().courses[0].id);clock.advance(10000);clock.shiftWall(86400000);assert.equal(h.guestTimedMinutes(h.getGuestWorkspace()),0);await h.studyTimer.action('stop');assert.equal(h.studyTimer.getSnapshot().session.elapsedMs,10000);
});
test('account timer uses server snapshot, current expectedVersion and conflict readback without retrying a mutation',async()=>{
 const h=harness();h.account();const clock=testClock(h,'2035-01-01T00:00:00Z'),at='2026-11-29T12:00:00.000Z',calls=[];let record={id:'timer-one',courseId:'course-one',courseName:'分数',status:'RUNNING',version:3,elapsedMs:45000,asOf:at,runningSince:'2026-11-29T11:59:15Z',startedAt:at,updatedAt:at,creditedMinutes:0};
 h.transport.defaults.adapter=async config=>{calls.push({url:config.url,method:config.method,data:config.data});if(config.method==='post'){record={...record,status:'PAUSED',version:4};throw Object.assign(new Error('synthetic'),{response:{status:409,data:{code:'TIMER_CONFLICT'}}});}return{data:{session:record,serverNow:at},status:200,statusText:'OK',headers:{},config};};
 await h.studyTimer.refresh();const initial=h.studyTimer.getSnapshot();clock.advance(5000);assert.equal(h.studyTimerElapsed(initial.session,initial.serverNow+5000),50000);await assert.rejects(()=>h.studyTimer.action('pause'));assert.equal(calls.filter(c=>c.method==='post').length,1);assert.equal(JSON.parse(calls.find(c=>c.method==='post').data).expectedVersion,3);assert.equal(h.studyTimer.getSnapshot().session.version,4);assert.equal(h.studyTimer.getSnapshot().session.status,'PAUSED');
});
test('late account timer reads cannot overwrite a replacement guest workspace',async()=>{
 const h=harness();h.account();let release;h.transport.defaults.adapter=config=>new Promise(resolve=>{release=()=>resolve({data:{session:{id:'old',version:1},serverNow:new Date().toISOString()},status:200,statusText:'OK',headers:{},config});});const pending=h.studyTimer.refresh();await new Promise(resolve=>setImmediate(resolve));h.guest(false);release();await pending;assert.equal(h.studyTimer.getSnapshot().session,null);
});
test('node mastery comes only from matching teaching evidence; adding, editing and deleting nodes recalculates the denominator',async()=>{
 const h=harness();h.guest(false);const {course}=await h.handleGuestData('POST','/courses',{name:'分数'}),{node}=await h.handleGuestData('POST',`/knowledge/${course.id}/nodes`,{name:'单位整体',description:'先确定单位整体。',masteryLevel:1});
 assert.equal((await h.getCourseMastery(course.id)).mastered,0);const content={id:node.id,name:node.name,description:node.description,parentIds:node.parentIds},fingerprint=await h.fingerprintKnowledgeNode(content);const lesson={id:'node-teaching',courseId:course.id,nodeId:node.id,phase:'review',source:{node:{...content,courseId:course.id,fingerprint}},turns:[{id:'transfer-one',phase:'transfer',round:1,status:'SUCCEEDED',assistant:{nodeAssessment:{nodeId:node.id,verdict:'demonstrated'}}}],updatedAt:new Date().toISOString()};h.rememberTeachingEvidence(lesson);
 let summary=await h.getCourseMastery(course.id);assert.equal(summary.ratio,1);assert.equal(summary.nodes[0].evidence.sessionId,'node-teaching');assert.equal((await h.handleGuestData('GET','/courses')).courses[0].masteryLevel,1);
 const extra=(await h.handleGuestData('POST',`/knowledge/${course.id}/nodes`,{name:'等值分数'})).node;assert.equal((await h.getCourseMastery(course.id)).ratio,.5);await h.handleGuestData('PUT',`/knowledge/node/${node.id}`,{description:'内容已改变'});assert.equal((await h.getCourseMastery(course.id)).mastered,0);await h.handleGuestData('DELETE',`/knowledge/node/${extra.id}`);assert.equal((await h.getCourseMastery(course.id)).total,1);assert.equal((await h.handleGuestData('GET','/courses')).courses[0].masteryLevel,0);
});

test('two timer consumers share one visible-page poll, observe a remote stop and release the poll on final unmount',async()=>{
 const h=harness();h.account();let reads=0,poll=null,cleared=0,current=null;h.context.window.addEventListener=()=>{};h.context.window.removeEventListener=()=>{};h.context.document={visibilityState:'visible'};h.context.setInterval=(fn,ms)=>{assert.equal(ms,20000);assert.equal(poll,null);poll=fn;return 1;};h.context.clearInterval=()=>{cleared++;poll=null;};h.transport.defaults.adapter=async config=>{reads++;return{data:{session:current,serverNow:new Date().toISOString()},status:200,statusText:'OK',headers:{},config};};
 const first=h.studyTimer.connect(),second=h.studyTimer.connect();await new Promise(resolve=>setImmediate(resolve));assert.equal(reads,1);h.context.document.visibilityState='hidden';poll();await new Promise(resolve=>setImmediate(resolve));assert.equal(reads,1);h.context.document.visibilityState='visible';current={id:'remote',courseId:'course',courseName:'分数',version:2,status:'STOPPED',elapsedMs:35000,asOf:new Date().toISOString(),creditedMinutes:0};poll();await new Promise(resolve=>setImmediate(resolve));assert.equal(h.studyTimer.getSnapshot().session.status,'STOPPED');first();assert.equal(cleared,0);second();assert.equal(cleared,1);
});

test('graph evidence projection refuses mismatched content fingerprints even when node IDs and positive status match',async()=>{
 const h=harness();h.guest();const node=h.getGuestWorkspace().nodes[0],fingerprint=await h.fingerprintKnowledgeNode(node),mastery={courseId:node.courseId,nodes:[{...node,fingerprint,status:'mastered'}],mastered:1,total:1,ratio:1};assert.equal((await h.projectGraphMastery([node],mastery))[0].masteryLevel,1);assert.equal((await h.projectGraphMastery([{...node,description:'另一端刚修改的内容'}],mastery))[0].masteryLevel,0);assert.equal((await h.projectGraphMastery([{...node,positionX:.8}],mastery))[0].masteryLevel,1);
});
