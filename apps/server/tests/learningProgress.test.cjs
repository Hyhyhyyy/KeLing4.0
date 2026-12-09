const {test}=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const {PrismaClient}=require('@prisma/client');
const {StudyTimerService,timedLearningProjection,splitTimedInterval}=require('../src/learning/studyTimer');
const {courseMastery,publicNodeMasteryLevel,nodeContent,nodeFingerprint}=require('../src/learning/nodeMastery');
const {projectLearningCourses}=require('../src/learning/learningProjection');
const {TeachbackService}=require('../src/learning/teachback');
const {validateTeachbackOutput,teachbackMessages}=require('../src/learning/teachbackModel');
const {editKnowledgeNode,deleteKnowledgeNode}=require('../src/services/knowledgeNodeEdits');
const {getJourneyCalendar}=require('../src/services/journey');
const {getJourneyProfile}=require('../src/services/journey');
const {completeOwnedTask}=require('../src/services/taskCompletion');
const {learningProgressRouter}=require('../src/learning/learningProgressRoutes');
if(process.env.NODE_ENV!=='test'||!/^file:.*keling-tests-/.test(process.env.DATABASE_URL||''))throw new Error('Use isolated SQLite test runner');
async function fixture(fn){const db=new PrismaClient(),userId=randomUUID(),other=randomUUID();try{for(const id of [userId,other])await db.user.create({data:{id,email:id+'@learning.test',passwordHash:'synthetic',totalStudyMinutes:120}});const course=await db.course.create({data:{userId,name:'分数',code:'',teacher:'',masteryLevel:.9,totalStudyMinutes:90}}),second=await db.course.create({data:{userId,name:'英语',code:'',teacher:''}});const node=await db.knowledgeNode.create({data:{courseId:course.id,name:'等值分数',description:'分子和分母同时乘相同非零数，分数的值不变；例如二分之一等于四分之二。',masteryLevel:.9}});await db.knowledgeNode.create({data:{courseId:course.id,name:'分母',description:'分母表示整体被平均分成的份数。'}});await require('./planetFixture.cjs').attachPlanet(db,userId,course);await require('./planetFixture.cjs').attachPlanet(db,userId,second);await fn({db,userId,other,course,second,node});}finally{await db.agentRun.deleteMany({where:{OR:[{userId:{contains:userId}},{userId:{contains:other}}]}});await db.user.deleteMany({where:{id:{in:[userId,other]}}});await db.$disconnect();}}
const request=()=>randomUUID();
test('public node read merges match content fingerprints in both directions, never merely a node id',()=>{
 const old={id:'n1',name:'分数',description:'一个整体平均分成若干份。',parentIds:'[]',masteryLevel:1},edited={...old,description:'分数相乘的另一项实质内容。'};
 const proof=row=>({courseId:'c1',mastered:1,total:1,ratio:1,nodes:[{...nodeContent(row),fingerprint:nodeFingerprint(nodeContent(row)),status:'mastered'}]});
 assert.equal(publicNodeMasteryLevel(old,proof(old)),1);
 assert.equal(publicNodeMasteryLevel(edited,proof(old)),0,'new content must not inherit evidence read before a concurrent edit');
 assert.equal(publicNodeMasteryLevel(old,proof(edited)),0,'old graph content must not inherit a newer teaching assessment');
 assert.equal(publicNodeMasteryLevel({...old,parentIds:'["n2"]'},proof(old)),0);
 assert.equal(publicNodeMasteryLevel({...old,positionX:.8,positionY:.2},proof(old)),1);
 assert.equal(publicNodeMasteryLevel(old,{...proof(old),nodes:[]}),0);
 assert.equal(publicNodeMasteryLevel(old,{...proof(old),nodes:proof(old).nodes.map(node=>({...node,status:'unmastered'}))}),0);
});
test('timer starts only explicitly, has one cross-device session and settles idempotently with fractional carry',async()=>fixture(async({db,userId,other,course,second})=>{
 let now=Date.parse('2026-11-29T01:00:00Z');const timer=new StudyTimerService(db,()=>new Date(now)),client2=new StudyTimerService(db,()=>new Date(now));
 assert.equal((await timer.current(userId)).session,null);assert.equal((await timedLearningProjection(db,userId,new Date(now))).totalMs,0);
 const starts=await Promise.allSettled([timer.start(userId,{courseId:course.id,clientRequestId:request()}),client2.start(userId,{courseId:second.id,clientRequestId:request()})]);assert.equal(starts.filter(v=>v.status==='fulfilled').length,1);assert.equal(starts.find(v=>v.status==='rejected').reason.code,'TIMER_ACTIVE');
 let session=(await timer.current(userId)).session;const actualCourse=session.courseId;now+=30000;assert.equal((await timer.current(userId)).session.elapsedMs,30000);
 const action={action:'stop',expectedVersion:session.version,clientRequestId:request()};await Promise.all([timer.action(userId,session.id,action),client2.action(userId,session.id,action)]);assert.equal(await db.studyRecord.count({where:{userId,type:'TIMED_LEARNING'}}),1);
 session=(await timer.start(userId,{courseId:actualCourse,clientRequestId:request()})).session;now+=30000;
 const during=await timedLearningProjection(db,userId,new Date(now));assert.equal(during.totalMs,60000);assert.equal(during.totalMinutes,1);
 await assert.rejects(()=>timer.action(other,session.id,{action:'stop',expectedVersion:1,clientRequestId:request()}),e=>e.code==='NOT_FOUND');
 await timer.action(userId,session.id,{action:'stop',expectedVersion:1,clientRequestId:request()});const done=await timedLearningProjection(db,userId,new Date(now));assert.equal(done.totalMs,60000);assert.equal(done.courseSessionCounts[actualCourse],2);
 assert.equal((await db.user.findUnique({where:{id:userId}})).totalStudyMinutes,120,'legacy self-report aggregate is preserved separately');
}));
test('pause/resume uses server time, rejects stale writes and cannot double count a projection racing stop',async()=>fixture(async({db,userId,course})=>{
 let now=Date.parse('2026-11-29T02:00:00Z');const timer=new StudyTimerService(db,()=>new Date(now));let session=(await timer.start(userId,{courseId:course.id,clientRequestId:request()})).session;now+=20000;
 session=(await timer.action(userId,session.id,{action:'pause',expectedVersion:1,clientRequestId:request()})).session;now+=50000;assert.equal((await timer.current(userId)).session.elapsedMs,20000);
 await assert.rejects(()=>timer.action(userId,session.id,{action:'resume',expectedVersion:1,clientRequestId:request()}),e=>e.code==='TIMER_CONFLICT');
 session=(await timer.action(userId,session.id,{action:'resume',expectedVersion:2,clientRequestId:request()})).session;now+=40000;
 const [projection]=await Promise.all([timedLearningProjection(db,userId,new Date(now)),timer.action(userId,session.id,{action:'stop',expectedVersion:3,clientRequestId:request()})]);assert.equal(projection.totalMs,60000);assert.equal((await timedLearningProjection(db,userId,new Date(now))).totalMs,60000);
 await assert.rejects(()=>timer.start(userId,{courseId:course.id,clientRequestId:request(),startedAt:'2000-01-01'}));
}));
test('Beijing midnight is split by actual intervals, linked tasks remain counted and subminute days retain precise totals',async()=>fixture(async({db,userId,course})=>{
 let now=Date.parse('2026-11-29T15:59:30Z');const timer=new StudyTimerService(db,()=>new Date(now)),task=await db.task.create({data:{userId,courseId:course.id,title:'线下自学',description:'',type:'DEEP_EXPLORATION'}});
 const session=(await timer.start(userId,{courseId:course.id,taskId:task.id,clientRequestId:request()})).session;now+=60000;await timer.action(userId,session.id,{action:'stop',expectedVersion:1,clientRequestId:request()});
 const records=await db.studyRecord.findMany({where:{userId,type:'TIMED_LEARNING'}});assert.equal(records.length,2);assert.ok(records.every(record=>record.taskId===task.id));
 const projection=await timedLearningProjection(db,userId,new Date(now));assert.equal(projection.byDay['2026-11-29'],30000);assert.equal(projection.byDay['2026-11-30'],30000);assert.equal(projection.totalMinutes,1);
 await completeOwnedTask(db,userId,task.id,60);assert.equal((await db.task.findUnique({where:{id:task.id}})).actualMinutes,60);assert.equal((await timedLearningProjection(db,userId,new Date(now))).totalMinutes,1);
 const calendar=await getJourneyCalendar(db,userId,'2026-11');assert.equal(calendar.totals.studyMinutes,1);assert.equal(calendar.days.find(day=>day.date==='2026-11-29').studyMs,30000);assert.equal(calendar.days.find(day=>day.date==='2026-11-30').studyMs,30000);
}));
test('the timer action limit never prevents a final stop and mutation projections ignore legacy mastery/time',async()=>fixture(async({db,userId,course})=>{
 let now=Date.parse('2026-11-29T03:00:00Z');const timer=new StudyTimerService(db,()=>new Date(now)),session=(await timer.start(userId,{courseId:course.id,clientRequestId:request()})).session;
 const row=await db.agentRun.findUnique({where:{id:session.id}}),stored=JSON.parse(row.result);stored.requests=Object.fromEntries(Array.from({length:1000},(_,i)=>['req-'+i,'hash']));await db.agentRun.update({where:{id:row.id},data:{result:JSON.stringify(stored)}});now+=30000;
 assert.equal((await timer.action(userId,session.id,{action:'stop',expectedVersion:1,clientRequestId:request()})).session.status,'STOPPED');
 const result=(await projectLearningCourses(db,userId,[course]))[0];assert.equal(result.masteryLevel,0);assert.equal(result.knowledgeNodeCount,2);assert.equal(result.historicalStudyMinutes,90);assert.equal(result.totalStudyMinutes,0);assert.equal(result.studySessionCount,1);
}));
test('duration achievements use explicit timed intervals, never historical self-reported counters',async()=>fixture(async({db,userId,course})=>{
 assert.equal((await getJourneyProfile(db,userId)).achievements.find(value=>value.id==='first_hour').unlocked,false);
 let now=Date.now()-3600000;const timer=new StudyTimerService(db,()=>new Date(now));const session=(await timer.start(userId,{courseId:course.id,clientRequestId:request()})).session;now+=3600000;await timer.action(userId,session.id,{action:'stop',expectedVersion:1,clientRequestId:request()});const profile=await getJourneyProfile(db,userId);assert.equal(profile.facts.studyMinutes,60);assert.equal(profile.achievements.find(value=>value.id==='first_hour').unlocked,true);assert.equal(profile.achievements.find(value=>value.id==='hundred_hours').unlocked,false);
}));
test('HTTP course/profile/node views project current timer and mastery, and active courses cannot disappear',async()=>fixture(async({db,userId,course,node})=>{
 const jwt=require('jsonwebtoken'),{app}=require('../src/index'),token=jwt.sign({userId},process.env.JWT_SECRET,{issuer:'keling-server',audience:'keling-clients'});const server=await new Promise(resolve=>{const running=app.listen(0,'127.0.0.1',()=>resolve(running));});const base='http://127.0.0.1:'+server.address().port+'/api',headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
 let now=Date.now()-125000;const timer=new StudyTimerService(db,()=>new Date(now)),session=(await timer.start(userId,{courseId:course.id,clientRequestId:request()})).session;
 try{
  const detail=await(await fetch(base+'/courses/'+course.id,{headers})).json();assert.ok(detail.course.totalStudyMinutes>=2);assert.equal(detail.course.historicalStudyMinutes,90);assert.equal(detail.course.masteryLevel,0);assert.equal(detail.course.knowledgeNodes.find(value=>value.id===node.id).masteryLevel,0);
  const profile=await(await fetch(base+'/user/profile',{headers})).json();assert.ok(profile.user.totalStudyMinutes>=2);assert.equal(profile.user.historicalStudyMinutes,120);
  for(const [method,body]of [['DELETE',undefined],['PUT',{isArchived:true}]])assert.equal((await fetch(base+'/courses/'+course.id,{method,headers,...(body?{body:JSON.stringify(body)}:{})})).status,409);
  assert.equal((await fetch(base+'/courses/'+course.id,{method:'PUT',headers,body:JSON.stringify({masteryLevel:1})})).status,200);assert.equal((await courseMastery(db,userId,course.id)).mastered,0);assert.equal((await db.course.findUnique({where:{id:course.id}})).masteryLevel,.9);
 }finally{now=Date.now();await timer.action(userId,session.id,{action:'stop',expectedVersion:1,clientRequestId:request()});await new Promise(resolve=>server.close(resolve));}
}));
function teachingAnswer(input,demonstrated=true){const turn=input.session.turns.find(v=>v.id===input.turnId),node=input.session.source.node,own={kind:'student',id:turn.id,quote:turn.studentText};const basic={reflection:'我听懂了你举的例子，还需要你检查我的理解。',question:turn.phase==='transfer'?'':'请检查我的复述，再说明新情境怎样应用？',focus:turn.phase==='transfer'?'transfer':'reasoning',sourceIds:[],evidence:[own]};if(turn.phase!=='transfer')return basic;
 const quoteNode={kind:'node',id:node.id,quote:node.description};return {...basic,review:{explained:[{text:'实际解释',evidence:[own]}],needsClarification:demonstrated?[]:[{text:'理由仍不充分',evidence:[own]}],transfer:[{text:'实际迁移',evidence:[own]}],nextStep:'继续检查适用条件。'},nodeAssessment:{nodeId:node.id,verdict:demonstrated?'demonstrated':'needs_clarification',reason:'仅依据当前实际讲解的合成测试评估',criteria:['concept','reasoning','transfer'].map((kind,i)=>{const student=input.session.turns.find(v=>v.round===turn.round&&v.phase===['explain','clarify','transfer'][i]);return {kind,supported:demonstrated,reason:'合成测试的充分性判断，不是真实模型证明',evidence:[{kind:'student',id:student.id,quote:student.studentText},quoteNode]};})}};}
async function teach(service,userId,session,wait){for(const text of ['分子和分母同时乘相同非零数，分数值不变。','原因是把每一份再平均细分，相同的整体比例没有改变。','新情境把半块饼分成四份，吃两份仍占整体的一半。']){await service.turn(session.id,{clientRequestId:request(),expectedVersion:session.version,text,usedNotes:false},{userId});await wait();session=(await service.get(session.id,{userId})).session;}return session;}
test('only valid node-specific teaching evidence lights current nodes; content/relations invalidate while positions do not',async()=>fixture(async({db,userId,course,node})=>{
 let pending;const service=new TeachbackService(db,async input=>teachingAnswer(input),work=>{pending=work;});let session=(await service.create({courseId:course.id,nodeId:node.id,clientRequestId:request()},{userId})).session;
 assert.equal(session.source.node.id,node.id);assert.equal(session.sourceStatus,'CURRENT');assert.ok(!teachbackMessages({session,context:{level:'入门',goal:''},turnId:'none'})[1].content.includes('answerIndex'));
 session=await teach(service,userId,session,()=>pending);assert.equal(session.phase,'review');let mastery=await courseMastery(db,userId,course.id);assert.equal(mastery.mastered,1);assert.equal(mastery.ratio,.5);assert.equal(mastery.nodes.find(v=>v.id===node.id).evidence.sessionId,session.id);
 await editKnowledgeNode(db,userId,{nodeId:node.id},{positionX:.1,positionY:.2,masteryLevel:1});assert.equal((await courseMastery(db,userId,course.id)).mastered,1);
 const added=await editKnowledgeNode(db,userId,{courseId:course.id},{name:'新知识点',description:'这是新增的知识点',masteryLevel:1});mastery=await courseMastery(db,userId,course.id);assert.equal(mastery.total,3);assert.equal(mastery.nodes.find(v=>v.id===added.id).status,'unmastered');
 await editKnowledgeNode(db,userId,{nodeId:node.id},{parentIds:[added.id]});assert.equal((await courseMastery(db,userId,course.id)).mastered,0);await editKnowledgeNode(db,userId,{nodeId:node.id},{parentIds:[]});assert.equal((await courseMastery(db,userId,course.id)).mastered,1,'restoring exactly the same semantic content can reuse its matching proof');
 await editKnowledgeNode(db,userId,{nodeId:node.id},{description:'实质改为分数乘法的另一知识点。'});assert.equal((await courseMastery(db,userId,course.id)).mastered,0);assert.equal((await service.get(session.id,{userId})).session.sourceStatus,'STALE');
 await deleteKnowledgeNode(db,userId,added.id);assert.equal((await courseMastery(db,userId,course.id)).total,2);
}));
test('three completed teaching stages with unresolved evidence do not imply mastery; foreign or empty nodes fail safely',async()=>fixture(async({db,userId,other,course,node})=>{
 let pending;const service=new TeachbackService(db,async input=>teachingAnswer(input,false),work=>{pending=work;});let session=(await service.create({courseId:course.id,nodeId:node.id,clientRequestId:request()},{userId})).session;session=await teach(service,userId,session,()=>pending);assert.equal(session.phase,'review');assert.equal((await courseMastery(db,userId,course.id)).mastered,0);
 await assert.rejects(()=>service.create({courseId:course.id,nodeId:node.id,clientRequestId:request()},{userId:other}),e=>e.code==='NOT_FOUND');await db.knowledgeNode.update({where:{id:node.id},data:{description:''}});await assert.rejects(()=>service.create({courseId:course.id,nodeId:node.id,clientRequestId:request()},{userId}),e=>e.code==='TEACHBACK_NODE_CONTENT_REQUIRED');
}));
test('a changed node rejects a late teaching result and never applies evidence to the edited content',async()=>fixture(async({db,userId,course,node})=>{
 let pending,release,entered;const reached=new Promise(resolve=>{entered=resolve;});const service=new TeachbackService(db,async input=>{const value=teachingAnswer(input);if(input.session.turns.find(turn=>turn.id===input.turnId).phase==='transfer'){entered();await new Promise(resolve=>{release=resolve;});}return value;},work=>{pending=work;});let session=(await service.create({courseId:course.id,nodeId:node.id,clientRequestId:request()},{userId})).session;
 for(const text of ['相同非零倍数保持比例。','因为整体和取用部分同时细分。']){await service.turn(session.id,{clientRequestId:request(),expectedVersion:session.version,text,usedNotes:false},{userId});await pending;session=(await service.get(session.id,{userId})).session;}
 await service.turn(session.id,{clientRequestId:request(),expectedVersion:session.version,text:'一半的饼再分为四份，取两份比例不变。',usedNotes:false},{userId});await reached;await editKnowledgeNode(db,userId,{nodeId:node.id},{description:'已经改成不同的概念与定义。'});release();await pending;
 const latest=(await service.get(session.id,{userId})).session;assert.equal(latest.turns.at(-1).status,'FAILED');assert.equal(latest.sourceStatus,'STALE');assert.equal((await courseMastery(db,userId,course.id)).mastered,0);
}));
test('invalid node IDs or invented evidence fail validation, and evidence storage failure rolls back successful turn state',async()=>fixture(async({db,userId,course,node})=>{
 let pending;const faultDb=new Proxy(db,{get(target,key){if(key==='$transaction')return (callback,options)=>db.$transaction(tx=>callback(new Proxy(tx,{get(inner,field){if(field==='agentRun')return new Proxy(inner.agentRun,{get(delegate,method){if(method==='upsert')return async()=>{throw new Error('synthetic evidence persistence failure');};const value=Reflect.get(delegate,method);return typeof value==='function'?value.bind(delegate):value;}});const value=Reflect.get(inner,field);return typeof value==='function'?value.bind(inner):value;}})),options);const value=Reflect.get(target,key);return typeof value==='function'?value.bind(target):value;}});
 const service=new TeachbackService(faultDb,async input=>{const value=teachingAnswer(input);if(value.nodeAssessment){const foreign=structuredClone(value);foreign.nodeAssessment.nodeId='foreign';assert.throws(()=>validateTeachbackOutput(foreign,input),e=>e.code==='TEACHBACK_INVALID_RESPONSE');const invented=structuredClone(value);invented.nodeAssessment.criteria[0].evidence[0].quote='学生没有说过的内容';assert.throws(()=>validateTeachbackOutput(invented,input),e=>e.code==='TEACHBACK_INVALID_RESPONSE');}return value;},work=>{pending=work;});let session=(await service.create({courseId:course.id,nodeId:node.id,clientRequestId:request()},{userId})).session;session=await teach(service,userId,session,()=>pending);
 assert.equal(session.phase,'transfer');assert.equal(session.turns.at(-1).status,'FAILED');assert.equal(session.turns.at(-1).assistant,undefined);assert.equal((await courseMastery(db,userId,course.id)).mastered,0);
}));
test('unknown routes pass through the new authenticated timer router, while its own routes require an account',async()=>{
 const express=require('express'),app=express();app.use('/api/learning/v1',learningProgressRouter({}));app.get('/api/learning/v1/public-check',(_req,res)=>res.json({public:true}));const server=await new Promise(resolve=>{const active=app.listen(0,'127.0.0.1',()=>resolve(active));});try{const base='http://127.0.0.1:'+server.address().port;assert.equal((await fetch(base+'/api/learning/v1/public-check')).status,200);assert.equal((await fetch(base+'/api/learning/v1/study-timer')).status,401);}finally{await new Promise(resolve=>server.close(resolve));}
});
