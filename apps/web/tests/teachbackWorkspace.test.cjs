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

test('node teaching binds an actual course node and course-filtered history without exposing practice answers',async()=>{
 const h=harness();h.account();const calls=[],node={id:'real-course-node',name:'单位整体',description:'先确定单位整体。',parentIds:[]};h.setFetch(async(url,options)=>{calls.push({url,options});return response(url.includes('?')?{sessions:[]}:{session:{...session(),courseId:'saved-course',nodeId:node.id}});});await h.teachbackAPI.listForCourse('saved-course',node.id);await h.teachbackAPI.startNode('saved-course',node,'node-request','planet-one','r0');const body=JSON.parse(calls[1].options.body);assert.deepEqual(body,{nodeId:node.id,courseId:'saved-course',regionId:'r0',clientRequestId:'node-request'});assert.match(calls[0].url,/courseId=saved-course&nodeId=real-course-node/);assert.equal(body.answer,undefined);assert.equal(body.node,undefined);
});
test('guest node teaching keeps the real preview signature and local graph node, and rejects unsigned manual courses',async()=>{
 const h=harness();h.guest(false);const planet=await h.planetAPI.confirm(signedDraft(),'confirm-node'),node=h.getGuestWorkspace().nodes.find(n=>n.courseId===planet.courseId),content={id:node.id,name:node.name,description:node.description,parentIds:node.parentIds};let calls=0,input;h.setFetch(async(url,options)=>{calls++;input=JSON.parse(options.body);return response({session:{...session(),courseId:planet.courseId,nodeId:node.id,sourceStatus:'SNAPSHOT'},sessionToken:'synthetic-node-session'});});await h.teachbackAPI.startNode(planet.courseId,content,'node-request',planet.id,'r0');assert.equal(input.preview.draftToken,'signed-teaching-fixture');assert.equal(input.node.id,node.id);assert.equal(input.courseId,planet.courseId);assert.notEqual(input.node.id,'n1');await assert.rejects(()=>h.teachbackAPI.startNode('manual-course',content,'unsigned'),/先生成学习星球/);assert.equal(calls,1);
});

test('guest node source changes make the signed old lesson read-only before either a turn or a new round is sent',async()=>{
 const h=harness();h.guest(false);const planet=await h.planetAPI.confirm(signedDraft(),'guest-stale-node'),node=h.getGuestWorkspace().nodes.find(n=>n.courseId===planet.courseId),fingerprint=await h.fingerprintKnowledgeNode(node),original={...session(),courseId:planet.courseId,nodeId:node.id,sourceStatus:'SNAPSHOT',source:{...session().source,node:{id:node.id,courseId:planet.courseId,name:node.name,description:node.description,parentIds:node.parentIds,fingerprint}}};let mutations=0;h.setFetch(async(url,options)=>{if(options.method==='POST')mutations++;return response({session:original,...(url.endsWith('/sessions')?{sessionToken:'signed-node-token'}:{})});});const created=await h.teachbackAPI.startNode(planet.courseId,node,'guest-node-start',planet.id,'r0');await h.handleGuestData('PUT',`/knowledge/node/${node.id}`,{description:'本机新修订的知识内容'});const saved=await h.teachbackAPI.get(created.id);assert.equal(saved.sourceStatus,'STALE');await assert.rejects(()=>h.teachbackAPI.turn(created,{clientRequestId:'should-not-send',expectedVersion:1,text:'新内容',usedNotes:false},new AbortController().signal,()=>{}),error=>error.code==='TEACHBACK_STALE_SOURCE');await assert.rejects(()=>h.teachbackAPI.nextRound(created,{clientRequestId:'no-new-round',expectedVersion:1}),error=>error.code==='TEACHBACK_STALE_SOURCE');assert.equal(mutations,1);
});

test('teaching attachment transport uses session authorization, explicit span selection and immutable history without changing practice',async()=>{
 const h=harness();h.account();h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);const calls=[],file={id:'attachment-one',sessionId:'teaching-one',name:'定义.md',format:'MARKDOWN',status:'PARSING',fileHash:'file-hash',byteLength:12,spans:[],warnings:[],createdAt:now};
 const ready={...file,status:'READY',content:'平均分是前提。',contentHash:'content-hash',parserVersion:'test',extraction:'text',spans:[{id:'span-one',ordinal:0,page:null,startUtf16:0,endUtf16:7,textHash:'span-hash'}]},selection=[{attachmentId:file.id,contentHash:'content-hash',spanIds:['span-one']}];
 h.setFetch(async(url,options)=>{calls.push({url,options});if(url.endsWith('/attachment-capabilities'))return response({formats:['TEXT','MARKDOWN','PDF'],maxFileBytes:524288,maxAttachments:3,maxSelectedChars:6000});if(url.endsWith('/attachments')&&options.method==='POST')return response({attachment:file},202);if(url.endsWith('/attachments'))return response({attachments:[ready]});if(url.endsWith('/attachment-one/cancel'))return response({attachment:{...file,status:'CANCELLED'}});if(url.endsWith('/attachment-one'))return response({attachment:ready});if(url.endsWith('/turns'))return response({session:{...session(),version:3,phase:'clarify',turns:[{...turn(),status:'SUCCEEDED',attachments:[{attachmentId:file.id,name:file.name,format:file.format,fileHash:file.fileHash,contentHash:ready.contentHash,parserVersion:ready.parserVersion,extraction:'text',warnings:[],spans:[{id:'span-one',page:null,text:'平均分是前提。',textHash:'span-hash'}]}],assistant:reply}]}},202);throw new Error('Unexpected test route');});
 assert.deepEqual(Array.from((await h.teachbackAPI.attachmentCapabilities()).formats),['TEXT','MARKDOWN','PDF']);const uploaded=await h.teachbackAPI.uploadAttachment(session(),{clientRequestId:'upload-one',name:file.name,format:'MARKDOWN',text:'平均分是前提。'});const updates=[];const parsed=await h.teachbackAPI.waitForAttachment(session().id,uploaded,new AbortController().signal,item=>updates.push(item.status));assert.equal(parsed.status,'READY');assert.deepEqual(updates,['PARSING','READY']);assert.equal((await h.teachbackAPI.listAttachments(session().id)).length,1);
 const result=await h.teachbackAPI.turn(session(),{clientRequestId:'turn-request',expectedVersion:1,text:'我用自己的例子解释平均分。',usedNotes:false,attachments:selection},new AbortController().signal,()=>{});assert.equal(result.turns[0].attachments[0].spans[0].text,'平均分是前提。');assert.deepEqual(JSON.parse(calls.find(call=>call.url.endsWith('/turns')).options.body).attachments,selection);assert.ok(calls.every(call=>!call.url.includes('/answers')&&call.options.headers.Authorization==='Bearer verified-account-a'));await h.teachbackAPI.cancelAttachment(session().id,file.id);assert.deepEqual(JSON.parse(calls.at(-1).options.body),{});
});

test('attachment input honors actual formats and byte limit, serializes binary without data URL and counts only selected spans',async()=>{
 const h=harness(),caps={formats:['TEXT','PDF'],maxFileBytes:10,maxAttachments:3,maxSelectedChars:6000};assert.equal((await h.attachmentFileInput(new File(['你好'],'说明.txt'),caps,'one')).text,'你好');await assert.rejects(()=>h.attachmentFileInput(new File(['image'],'图.png'),caps,'unsupported'),/暂不支持/);await assert.rejects(()=>h.attachmentFileInput(new File(['12345678901'],'big.txt'),caps,'large'),/超过/);const binary=await h.attachmentFileInput(new File([new Uint8Array([0,1,254,255])],'题.pdf'),caps,'binary');assert.equal(binary.base64,'AAH+/w==');assert.equal(binary.text,undefined);
 const files=[{id:'a',content:'甲乙丙丁',contentHash:'h',spans:[{id:'s1',startUtf16:0,endUtf16:2},{id:'s2',startUtf16:2,endUtf16:4}]}];assert.equal(h.selectedAttachmentChars(files,[{attachmentId:'a',contentHash:'h',spanIds:['s1']}]),2);assert.equal(h.selectedAttachmentChars(files,[{attachmentId:'a',contentHash:'old',spanIds:['s1']}]),0);assert.deepEqual(JSON.parse(JSON.stringify(h.snapshotSelections([{attachmentId:'a',contentHash:'h',spans:[{id:'s2'}]}]))),[{attachmentId:'a',contentHash:'h',spanIds:['s2']}]);
});

test('guest attachment upload and polling use opaque session token and cannot leak into replacement guest session',async()=>{
 const h=harness();h.guest(false);const planet=await h.planetAPI.confirm(signedDraft(),'attachment-preview'),calls=[];h.setFetch(async(url,options)=>{calls.push({url,options});if(url.endsWith('/sessions'))return response({session:{...session(),sourceStatus:'SNAPSHOT'},sessionToken:'attachment-guest-token'});return response({attachment:{id:'guest-file',sessionId:session().id,status:'PARSING',spans:[],warnings:[]}},202);});const s=await h.teachbackAPI.start(planet.id,'r0','attachment-start');await h.teachbackAPI.uploadAttachment(s,{clientRequestId:'attachment-upload',name:'notes.txt',format:'TEXT',text:'选择的材料'});assert.equal(calls.at(-1).options.headers['X-Teachback-Token'],'attachment-guest-token');assert.equal(calls.at(-1).options.headers.Authorization,undefined);h.guest(false);await assert.rejects(()=>h.teachbackAPI.getAttachment(s.id,'guest-file'),/会话已结束/);assert.equal(calls.length,2);
});

test('attachment failures show fixed format and selection reasons and local polling timeout never claims server cancellation',async()=>{
 const h=harness();h.account();for(const [code,message] of [['TEACHBACK_ATTACHMENT_SELECTION_INVALID','附件版本或片段'],['PDF_PARSE_FAILED','是否加密或损坏'],['TEACHBACK_ATTACHMENT_LIMIT','30 份附件']]){h.setFetch(async()=>response({code,error:'private adapter text must not render'},400));await assert.rejects(()=>h.teachbackAPI.uploadAttachment(session(),{clientRequestId:'invalid',name:'材料.pdf',format:'PDF',base64:'AA=='}),error=>error.message.includes(message)&&!error.message.includes('private'));}
 const budgets=[];h.context.AbortSignal={any:AbortSignal.any.bind(AbortSignal),timeout(ms){budgets.push(ms);return AbortSignal.timeout(ms===150000?10:ms);}};h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);const parsing={id:'parsing',sessionId:session().id,status:'PARSING'};let posts=0;h.setFetch(async(_url,options)=>{if(options.method==='POST')posts++;return response({attachment:parsing});});await assert.rejects(()=>h.teachbackAPI.waitForAttachment(session().id,parsing,new AbortController().signal,()=>{}),/等待已超时.*重新读取/);assert.ok(budgets.includes(150000));assert.equal(posts,0);
});

test('guest node teaching projects graph metadata out of the strict node input',async()=>{
 const h=harness();h.guest(false);const planet=await h.planetAPI.confirm(signedDraft(),'confirm-node-projection');let payload;
 h.setFetch(async(url,options)=>{payload=JSON.parse(options.body);return response({session:session(),sessionToken:'opaque'});});
 const node={id:'node-one',name:'分数',description:'平均分',parentIds:[],courseId:planet.courseId,status:'unmastered',positionX:12,positionY:30,masteryLevel:0,fingerprint:'local'};
 await h.teachbackAPI.startNode(planet.courseId,node,'start-node',planet.id,'r0');
 assert.deepEqual(payload.node,{id:'node-one',name:'分数',description:'平均分',parentIds:[]});
 assert.equal(payload.preview.draftToken,'signed-teaching-fixture');
});

test('polling recovers a transient network failure without resubmitting the teaching turn',async()=>{
 const h=harness();h.account();h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);let gets=0,posts=0;
 const running={...session(),status:'RUNNING',turns:[turn()]};
 h.setFetch(async(url,options)=>{if(options.method==='POST'){posts++;return response({session:running});}if(++gets===1)throw new TypeError('fetch failed');return response({session:{...running,status:'READY',turns:[{...turn(),status:'SUCCEEDED',assistant:reply}]}});});
 const result=await h.teachbackAPI.turn(session(),{clientRequestId:'turn-request',expectedVersion:1,text:'讲述',usedNotes:false},new AbortController().signal,()=>{});
 assert.equal(result.turns[0].status,'SUCCEEDED');assert.equal(posts,1);assert.equal(gets,2);
});

test('persistent polling outage stops after three attempts and preserves the running turn',async()=>{
 const h=harness();h.account();h.context.setTimeout=(fn,ms)=>setTimeout(fn,ms===1500?1:ms);let gets=0;
 h.setFetch(async()=>{gets++;return response({code:'UPSTREAM_UNAVAILABLE'},503);});
 await assert.rejects(()=>h.teachbackAPI.waitForReady({...session(),status:'RUNNING',turns:[turn()]},new AbortController().signal,()=>{}),/讲述已保留/);
 assert.equal(gets,3);
});
