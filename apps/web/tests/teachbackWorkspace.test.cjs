const {test}=require('node:test');
const assert=require('node:assert/strict');
const harness=require('./expeditionHarness.cjs');
const response=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
const now='2026-11-29T00:00:00Z';
const session=()=>({id:'teaching-one',planetId:'planet-one',regionId:'r0',subject:'分数',regionTitle:'等值分数',version:1,round:1,phase:'explain',status:'READY',sourceStatus:'CURRENT',source:{fingerprint:'source-v1',savedAt:now,lesson:'把单位整体平均分，二分之一和四分之二表示同样大小。',objectives:['解释等值分数'],sources:[{id:'s1',title:'合成测试来源',url:'https://example.org/fractions',snippet:'把单位整体平均分。'}]},turns:[],createdAt:now,updatedAt:now,maxRounds:3});
const turn=(text='分数需要先说明单位整体。')=>({id:'turn-one',requestId:'turn-request',round:1,phase:'explain',studentText:text,usedNotes:true,status:'RUNNING',createdAt:now});
const reply={reflection:'你先说明了单位整体。',question:'为什么分的每一份要一样大？',focus:'concept',sourceIds:['s1'],evidence:[{kind:'student',id:'turn-one',quote:'单位整体'}]};
const signedDraft=()=>({draft:{id:'planet-one',subject:'分数',level:'初学者',goal:'理解分数',title:'分数探索',story:'从平均分开始。',planetStyleIndex:1,reviewStatus:'UNREVIEWED',generatedBy:{providerId:'fixture',model:'test',at:now},regions:[0,1,2].map(i=>({id:'r'+i,title:'区域'+i,description:'认识分数',lesson:'把单位整体平均分。',objectives:['解释分数'],estimatedMinutes:10,prerequisiteIds:i?['r'+(i-1)]:[],questions:[{id:'q'+i,prompt:'一半可以写成什么？',options:['1/2','1/3'],answerIndex:0,explanation:'一半对应1/2。'}]}))},draftToken:'signed-teaching-fixture'});

test('account teaching is independent: real transport polls session, records usedNotes, never touches practice endpoints',async()=>{
 const h=harness();h.account();h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);const calls=[],updates=[];const start=session(),running={...start,version:2,status:'RUNNING',turns:[turn()]},complete={...running,version:3,status:'READY',phase:'clarify',turns:[{...turn(),status:'SUCCEEDED',assistant:reply,completedAt:now}]};
 h.setFetch(async(url,options)=>{calls.push({url,options});if(url.endsWith('/sessions'))return response({session:start});if(url.endsWith('/turns'))return response({session:running},202);return response({session:complete});});
 const first=await h.teachbackAPI.start('planet-one','r0','start-request');const result=await h.teachbackAPI.turn(first,{clientRequestId:'turn-request',expectedVersion:1,text:turn().studentText,usedNotes:true},new AbortController().signal,s=>updates.push(s));
 assert.equal(result.phase,'clarify');assert.equal(result.turns[0].usedNotes,true);assert.deepEqual(updates.map(s=>s.status),['RUNNING','READY']);
 assert.ok(calls.every(c=>c.url.includes('/learning/v1/teachback/')&&c.options.headers.Authorization==='Bearer verified-account-a'));
 assert.deepEqual(JSON.parse(calls[0].options.body),{planetId:'planet-one',regionId:'r0',clientRequestId:'start-request'});
 assert.equal(JSON.parse(calls[1].options.body).usedNotes,true);assert.ok(calls.every(c=>!c.url.includes('/answers')));
});

test('failed AI teaching keeps explanation and phase, does not invent a reply or automatically retry',async()=>{
 const h=harness();h.account();h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);let posts=0;const running={...session(),version:2,status:'RUNNING',turns:[turn('我的原始讲解')]};
 h.setFetch(async(url,options)=>{if(options.method==='POST'){posts++;return response({session:running},202);}return response({session:{...running,version:3,status:'READY',turns:[{...running.turns[0],status:'FAILED',error:{code:'NATIVE_MODEL_FAILED',message:'星芽这次未能完成回应，原讲解已保留，可重新发送'}}]}});});
 const result=await h.teachbackAPI.turn(session(),{clientRequestId:'turn-request',expectedVersion:1,text:'我的原始讲解',usedNotes:false},new AbortController().signal,()=>{});
 assert.equal(posts,1);assert.equal(result.phase,'explain');assert.equal(result.turns[0].studentText,'我的原始讲解');assert.equal(result.turns[0].status,'FAILED');assert.equal(result.turns[0].assistant,undefined);
});

test('guest teaching uses the existing real signed draft and an isolated opaque session token; ending guest clears it',async()=>{
 const h=harness();h.guest(false);h.context.localStorage.setItem('token','unrelated-account-token');const planet=await h.planetAPI.confirm(signedDraft(),'confirm-planet'),before=JSON.stringify(planet);const calls=[];
 h.setFetch(async(url,options)=>{calls.push({url,options});return response({session:{...session(),sourceStatus:'SNAPSHOT'},...(url.endsWith('/sessions')?{sessionToken:'opaque-teaching-token'}:{})});});
 const created=await h.teachbackAPI.start(planet.id,'r0','start-teaching');await h.teachbackAPI.get(created.id);const input=JSON.parse(calls[0].options.body);
 assert.equal(input.preview.draftToken,'signed-teaching-fixture');assert.equal(input.preview.draft.id,planet.id);assert.equal(input.planetId,undefined);
 assert.ok(calls.every(call=>call.options.headers.Authorization===undefined));assert.equal(calls[1].options.headers['X-Teachback-Token'],'opaque-teaching-token');assert.equal(h.context.localStorage.getItem('opaque-teaching-token'),null);
 assert.equal((await h.teachbackAPI.list(planet.id,'r0')).length,1);assert.equal(JSON.stringify(await h.planetAPI.get(planet.id)),before);
 h.endGuestSession();h.guest(false);assert.equal((await h.teachbackAPI.list(planet.id,'r0')).length,0);await assert.rejects(()=>h.teachbackAPI.get(created.id),/本次教学会话已结束/);
});

test('account switch refuses late teaching responses before caching or updating replacement workspace',async()=>{
 const h=harness();h.account('first');let release;h.setFetch(()=>new Promise(resolve=>{release=()=>resolve(response({session:session(),sessionToken:'not-a-guest-token'}));}));
 const pending=h.teachbackAPI.start('planet-one','r0','start');h.guest(false);release();await assert.rejects(()=>pending,/学习空间已切换/);assert.equal((await h.teachbackAPI.list('planet-one','r0')).length,0);
});

test('teaching cancellation and next round send explicit current versions, while stale-source error remains actionable',async()=>{
 const h=harness();h.account();const calls=[];h.setFetch(async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});return response({session:{...session(),version:5,status:'READY',phase:url.endsWith('/rounds')?'explain':'clarify',round:url.endsWith('/rounds')?2:1}});});
 await h.teachbackAPI.cancel({...session(),version:4,status:'RUNNING'},{expectedVersion:4,clientRequestId:'cancel'});const round=await h.teachbackAPI.nextRound({...session(),version:4,phase:'review'},{expectedVersion:4,clientRequestId:'round'});
 assert.equal(round.round,2);assert.equal(calls[0].body.expectedVersion,4);assert.ok(calls[0].url.endsWith('/cancel'));assert.ok(calls[1].url.endsWith('/rounds'));
 h.setFetch(async()=>response({code:'TEACHBACK_STALE_SOURCE',error:'not rendered raw provider details'},409));await assert.rejects(()=>h.teachbackAPI.turn(session(),{clientRequestId:'turn',expectedVersion:1,text:'原文仍由界面保留',usedNotes:true},new AbortController().signal,()=>{}),error=>error.code==='TEACHBACK_STALE_SOURCE'&&/讲义已更新/.test(error.message));
});
