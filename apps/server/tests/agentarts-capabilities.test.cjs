const {test}=require('node:test');
const assert=require('node:assert/strict');
const {workflow,completeWorkflow}=require('../src/agentarts/capabilities');
const {capabilities}=require('../src/agentarts/settings');
const {readRuntimeStream}=require('../src/agentarts/runtime');
const {publicChatModel,catalog,selectedProvider}=require('../src/ai/catalog');
const {complete,embed}=require('../src/ai/transport');
const {planetCatalog,usesNativePlanetGenerator}=require('../src/learning/planets');
const url='https://test.cn-southwest-2.huaweicloud-agentarts.com/runtimes/test/invocations';
const stream=(...events)=>new Response(events.map(e=>'data: '+JSON.stringify(e)+'\r\n\r\n').join(''));
const end={event:'end'};
const finish=result=>({event:'workflow_finished',data:{status:{desc:'succeeded',code:1},outputs:{user_fields:{result:JSON.stringify(result)}}}});
function configure(t,actions){
 const old={...process.env},original=global.fetch;
 t.after(()=>{global.fetch=original;for(const k of Object.keys(process.env))if(!(k in old))delete process.env[k];Object.assign(process.env,old);});
 process.env.AGENTARTS_CAPABILITIES=actions.join(',');
 for(const action of actions){
   const prefix='AGENTARTS_'+action.toUpperCase();
   process.env[prefix+'_URL']=url;
   process.env[prefix+'_KEY']='fixture-secret';
 }
}
test('published workflow accepts only completed result, never plan or partial messages',async()=>{
 for(const events of [[finish({})],[{event:'node_wait'},end],[{event:'error'},end],[{event:'workflow_finished',data:{status:{desc:'failed'},outputs:{result:'{}'}}},end],[{event:'workflow_finished',data:{status:{desc:'succeeded'},outputs:{responseContent:'{}'}}},end],[end,finish({})]])
   await assert.rejects(readRuntimeStream(stream(...events).body,()=>{},'result'));
});
test('each action uses a fresh session and server-only authorization',async t=>{
 configure(t,capabilities);
 const sessions=new Set();
 global.fetch=async (target,opts)=>{
  assert.equal(target,url);assert.equal(opts.redirect,'error');assert.equal(opts.headers.Authorization,'Bearer fixture-secret');
  const {inputs}=JSON.parse(opts.body);assert.equal(inputs.requestId,opts.headers['x-hw-agentarts-session-id']);
  assert.deepEqual(JSON.parse(inputs.payload),{sample:1});sessions.add(inputs.requestId);
  return stream(finish({action:inputs.action}),end);
 };
 for(const action of capabilities)assert.deepEqual(await workflow(action,{sample:1},new AbortController().signal),{action});
 assert.equal(sessions.size,capabilities.length);
});
test('chat and planet catalogs switch independently and missing credentials fail closed',async t=>{
 configure(t,['chat','planet','embedding']);
 process.env.TRIAL_AI_ENABLED='true';
 assert.equal(planetCatalog().providers[0].id,'agentarts');
 assert.equal(usesNativePlanetGenerator({subject:'数学'}),true);
 assert.equal(JSON.stringify(catalog()).includes('fixture-secret'),false);
 const {provider,model}=publicChatModel();assert.equal(provider.id,'agentarts');
 global.fetch=async()=>stream(finish({content:'测试回答'}),end);
 assert.equal((await complete(provider,model,[{role:'user',content:'测试'}])).content,'测试回答');
 global.fetch=async()=>stream(finish({data:[{index:0,embedding:[0,0]}]}),end);
 await assert.rejects(embed(selectedProvider('agentarts-embedding','agentarts-embedding','embedding'),'agentarts-embedding',['测试']),{code:'INVALID_EMBEDDING'});
 delete process.env.AGENTARTS_CHAT_KEY;
 assert.equal(publicChatModel(),undefined);
 await assert.rejects(workflow('chat',{},new AbortController().signal),{code:'NOT_CONFIGURED'});
});
test('teach accepts direct structured output for downstream teaching validation',async t=>{
 configure(t,['teach','chat']);
 const output={reflection:'我听懂了先进先出',question:'队首为什么先取出？',focus:'reasoning',sourceIds:[],evidence:[{kind:'student',id:'turn-01',quote:'先进先出'}]};
 const messages=[{role:'user',content:'队列先进先出'}];
 for(const result of [output,{content:output},{content:JSON.stringify(output)}]){
  global.fetch=async()=>stream(finish(result),end);
  assert.deepEqual(JSON.parse((await completeWorkflow('teach',messages,100)).content),output);
 }
 global.fetch=async()=>stream(finish(output),end);
 await assert.rejects(completeWorkflow('chat',messages,100),{code:'INVALID_RESPONSE'});
 global.fetch=async()=>stream(finish({error:'UNSUPPORTED_ACTION'}),end);
 await assert.rejects(completeWorkflow('teach',messages,100),{code:'INVALID_RESPONSE'});
});
test('authorization, quota, malformed result and cancellation never retry another provider',async t=>{
 configure(t,['chat']);let calls=0;
 for(const [status,code] of [[403,'PROVIDER_AUTH'],[429,'PROVIDER_LIMIT'],[200,'INVALID_RESPONSE']]){
  global.fetch=async()=>{calls++;return status===200?stream(finish('not an object'),end):new Response('',{status});};
  await assert.rejects(workflow('chat',{},new AbortController().signal),{code});
 }
 await assert.rejects(workflow('chat',{},AbortSignal.abort()),{code:'CANCELLED'});
 assert.equal(calls,3);
});

test('AgentArts maps only fixed prerequisites and known visual fields before validation', () => {
 const {normalizeWorkflowOutput:adapt}=require('../src/agentarts/capabilities');
 const raw={regions:[{id:'r1'},{id:'r2'},{id:'r3',prerequisiteIds:['r1']}]};
 assert.deepEqual(adapt('planet',raw).regions.map(r=>r.prerequisiteIds),[[],['r1'],['r1']]);
 assert.equal(raw.regions[1].prerequisiteIds,undefined);
 const other={regions:[{id:'x'},...raw.regions.slice(1)]};
 assert.equal(adapt('planet',other),other);
 assert.deepEqual(adapt('visual',{identity:{name:'moon'},details:['a','b']}),{identity:'moon',details:'a；b'});
 assert.deepEqual(adapt('visual',{identity:'x',details:[{}]}).details,[{}]);
});
