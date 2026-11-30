const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module');
const file=require.resolve('./native-planet.service.ts'),mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;const registrations={},warnings=[];
mod.require=name=>name==='@nestjs/common'?{Inject:()=>()=>{},Injectable:()=>x=>x,Logger:class{log(){}warn(value){warnings.push(value);}}}:name.includes('keling-server.cjs')?{publicGenerationError:require('../../../../../apps/server/dist/learning/generationErrors').publicGenerationError,registerTopicResearchProvider:f=>registrations.search=f,registerLearningPlanetGenerator:f=>registrations.planet=f,registerLearningQuestionGenerator:f=>registrations.question=f,registerLearningSimilarQuestionsGenerator:f=>registrations.similar=f,registerPlanetContentReviewer:f=>registrations.review=f}:name==='jsonrepair'?require(name):{};
mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,experimentalDecorators:true}}).outputText,file);const {NativePlanetService,isJsonOutputParseFailure,repairReviewJson,nativePluginFailureDiagnostic}=mod.exports;
const signal=()=>new AbortController().signal;
test('native JSON instance descriptions satisfy the official 500-character input limit',()=>{
 const directory=require('node:path').join(__dirname,'../../capabilities');
 for(const name of fs.readdirSync(directory).filter(x=>x.endsWith('.json'))){
  const instance=JSON.parse(fs.readFileSync(require('node:path').join(directory,name),'utf8'));
  for(const field of instance.formValue?.jsonStructure??[])assert.ok(field.paramDescription.length<=500,`${name}:${field.name} exceeds the plugin's 500-character limit`);
 }
});
test('full review and initial visual design permit the genuinely empty optional inputs rejected by required plugin fields',()=>{
 const directory=require('node:path').join(__dirname,'../../capabilities');
 for(const [name,field]of [['keling-planet-content-review','scopeQuestionId'],['keling-planet-visual-design','instruction']]){
  const instance=JSON.parse(fs.readFileSync(require('node:path').join(directory,name+'.json'),'utf8'));
  assert.ok(instance.paramsSchema.properties[field]);assert.ok(!instance.paramsSchema.required.includes(field));assert.ok(instance.formValue.prompt.includes('{{input.'+field+'}}'));
 }
});
test('native review receives full unmodified draft and exact optional question scope',async()=>{
 const calls=[],response={reviewedQuestionIds:['q1'],issues:[],orderingChecks:[]},caps={load:id=>({call:async(action,input)=>{calls.push({id,action,input});return response;}})};
 new NativePlanetService(caps,{},{}).onModuleInit();const draft={regions:[{id:'r1',questions:[{id:'q1'}]}],research:{sources:[]}};
 assert.equal(await registrations.review(draft,signal(),'q1'),response);assert.equal(calls[0].id,'keling-planet-content-review');assert.equal(calls[0].input.scopeQuestionId,'q1');assert.deepEqual(JSON.parse(calls[0].input.draft),draft);
 await registrations.review(draft,signal());assert.equal(calls[1].input.scopeQuestionId,'');
 assert.equal(calls[1].input.previousOutput,'');await registrations.review(draft,signal(),undefined,{previousOutput:response,validationFeedback:'issues[0].evidence[0].quote is missing'});
 assert.deepEqual(JSON.parse(calls[2].input.previousOutput),response);assert.equal(calls[2].input.validationFeedback,'issues[0].evidence[0].quote is missing');assert.equal(calls[2].input.draft,calls[0].input.draft);
});
test('native review never nests a model retry inside the server review budget and rejects opaque, permission and quota errors',async()=>{
 const parseError={name:'PluginError',code:'EXECUTION_ERROR',details:{raw:'{"x":function(){}}',error:"SyntaxError: Unexpected token in JSON at position 9"}};
 assert.equal(isJsonOutputParseFailure(parseError),true);
 for(const failure of [{name:'PluginError',message:'[object Object]'}, {name:'PluginError',code:'UNAUTHORIZED'}, {name:'RateLimitError'}]){
  let count=0;new NativePlanetService({load:()=>({call:async()=>{count++;throw failure;}})},{},{}).onModuleInit();
  await assert.rejects(()=>registrations.review({},signal()));assert.equal(count,1);
 }
 let rawCalls=0;new NativePlanetService({load:()=>({call:async()=>{rawCalls++;throw parseError;}})},{},{}).onModuleInit();assert.equal(await registrations.review({},signal()),parseError.details.raw);assert.equal(rawCalls,1);
 const controller=new AbortController();let count=0;new NativePlanetService({load:()=>({call:async()=>{count++;controller.abort();throw parseError;}})},{},{}).onModuleInit();await assert.rejects(()=>registrations.review({},controller.signal));assert.equal(count,1);
});
test('deterministic JSON syntax repair keeps quoted evidence and avoids a second model call without treating content as verified',async()=>{
 const expected={reviewedQuestionIds:['q1'],reviewedRegionIds:['r1'],reviewedNodeIds:[],issues:[{reason:'材料说"混乱"，不等于可比尺度',evidence:[{kind:'source',id:'s1',quote:'原文第一行\n第二行'}]}],orderingChecks:[]};
 const valid=JSON.stringify(expected),broken=valid.replace('"orderingChecks":[]','"orderingChecks":[],').replace('原文第一行\\n第二行','原文第一行\n第二行');
 const error={name:'PluginError',code:'EXECUTION_ERROR',details:{raw:broken,error:'SyntaxError: Bad control character in string literal in JSON at position 9'}};
 assert.deepEqual(repairReviewJson(error),expected);assert.equal(repairReviewJson({...error,code:'UNAUTHORIZED'}),undefined);assert.equal(repairReviewJson({name:'PluginError'}),undefined);
 let count=0;new NativePlanetService({load:()=>({call:async()=>{count++;throw error;}})},{},{}).onModuleInit();
 assert.deepEqual(await registrations.review({},signal()),expected);assert.equal(count,1);
 // Malformed semantic shape remains malformed: the adapter must not invent coverage, citations or a pass flag.
 const partial=repairReviewJson({...error,details:{...error.details,raw:'{"issues":[],}'}});assert.deepEqual(partial,{issues:[]});assert.ok(!('reviewedQuestionIds'in partial));
});
test('raw search uses official request contract and current user context, not model fabricated citations',async()=>{
 let request;const http={instance:{post:async(...args)=>{request=args;return new Response(JSON.stringify({data:{output:{results:[{title:'原始来源',url:'https://example.org',summary:'原始搜索摘要'}]}}}));}}};
 new NativePlanetService({},http,{get:key=>key==='userId'?'test-platform-user':undefined}).onModuleInit();
 const out=await registrations.search('抽象词语 含义',signal());assert.equal(out.results.length,1);assert.equal(request[0],'/api/v1/studio/innerapi/integration_apis/call');assert.deepEqual(request[1],{apiName:'tool.web_search',userID:'test-platform-user',input:{query:'抽象词语 含义'}});assert.equal(request[2].timeout,30000);assert.ok(request[2].signal);
});
test('authorization errors and malformed search output fail without leaking provider text',async()=>{
 for(const response of [()=>new Response('private credential details',{status:403}),()=>new Response(JSON.stringify({data:{output:{summary:'fake citation'}}}))]){
  new NativePlanetService({},{instance:{post:async()=>response()}},{get:()=>''}).onModuleInit();await assert.rejects(()=>registrations.search('term',signal()),e=>['PROVIDER_AUTH','INVALID_RESPONSE'].includes(e.code)&&e.failure.stage==='research'&&!e.message.includes('private credential'));
 }
});
test('planet and single-question capabilities receive the selected lesson, count and original research',async()=>{
 const calls=[],caps={load:id=>({call:async(action,input)=>{calls.push({id,action,input});return id==='keling-learning-question'?{question:{id:'q1',kind:'multiple_choice'}}:{title:'主题',story:'开场',planetStyleIndex:1,regions:[]};}})};
 new NativePlanetService(caps,{},{}).onModuleInit();const input={subject:'抽象主题',level:'入门',goal:'比较两义',contextMode:'auto',questionCount:18,research:{status:'grounded',sources:[{id:'s1'}]}};
 await registrations.planet(input,signal());await registrations.question({...input,lesson:'既有课文',question:{id:'q1'},instruction:'改成多选题'},signal());
 assert.equal(calls[0].input.questionCount,'18');assert.deepEqual(JSON.parse(calls[0].input.research),input.research);assert.equal(calls[1].id,'keling-learning-question');assert.equal(calls[1].input.lesson,'既有课文');assert.equal(calls[1].input.instruction,'改成多选题');
 assert.equal(calls[0].input.previousOutput,'');assert.equal(calls[0].input.validationFeedback,'');
 await registrations.planet({...input,previousOutput:'{"regions":[]}',validationFeedback:'wrong total count'},signal());
 assert.equal(calls[2].input.previousOutput,'{"regions":[]}');assert.equal(calls[2].input.validationFeedback,'wrong total count');assert.equal(calls[2].input.research,calls[0].input.research);
});
test('similar questions use the fresh research and only necessary parent fields, returning exactly two',async()=>{
 let request;const output={questions:[{kind:'multiple_choice'},{kind:'multiple_choice'}],error:''};
 new NativePlanetService({load:id=>({call:async(action,input)=>{request={id,action,input};return output;}})},{},{}).onModuleInit();
 const input={subject:'主题',level:'入门',goal:'',contextMode:'auto',research:{sources:[{id:'s1',url:'https://fresh.example.org'}]},lesson:'原课文',question:{id:'q1',kind:'multiple_choice',prompt:'原题',options:['甲','乙','丙','丁'],answerIndex:0,answerIndices:[0,2],explanation:'解释',practiceResearch:{privateMarker:'do-not-copy'},similarTo:'old'},instruction:''};
 assert.deepEqual(await registrations.similar(input,signal()),{questions:output.questions});assert.equal(request.id,'keling-learning-similar-questions');assert.deepEqual(JSON.parse(request.input.research),input.research);const parent=JSON.parse(request.input.question);assert.deepEqual(Object.keys(parent).sort(),['kind','options','prompt']);assert.equal(parent.kind,'multiple_choice');assert.ok(!('practiceResearch'in parent));assert.ok(!('similarTo'in parent));assert.ok(request.input.instruction);
 output.questions=[];output.error='来源没有共同排序尺度';await assert.rejects(()=>registrations.similar(input,signal()),e=>e.code==='INVALID_QUESTION');
});

test('recovery background reaches native generation without making it an authoritative source or a required empty field',async()=>{
 const calls=[],caps={load:id=>({call:async(action,input)=>{calls.push({id,input});return id==='keling-learning-similar-questions'?{questions:[{},{}]}:id==='keling-learning-question'?{question:{id:'q1'}}:{title:'合成主题',story:'合成故事',planetStyleIndex:1,regions:[]};}})};
 new NativePlanetService(caps,{},{}).onModuleInit();
 const input={subject:'飞盘',level:'入门',research:{status:'grounded',sources:[{id:'s1',url:'https://example.org/rules'}]},question:{kind:'single_choice',prompt:'原题',options:[]},recovery:{clarification:'关注此规则版本',anchorUrls:['https://example.org/rules']}};
 for(const name of ['planet','question','similar'])await registrations[name](input,signal());
 for(const call of calls){assert.deepEqual(JSON.parse(call.input.recovery),input.recovery);assert.deepEqual(JSON.parse(call.input.research),input.research);}
 await registrations.planet({...input,recovery:undefined},signal());assert.equal(calls[3].input.recovery,'');
 const path=require('node:path');
 for(const name of ['keling-learning-planet','keling-learning-question','keling-learning-similar-questions']){
  const instance=JSON.parse(fs.readFileSync(path.join(__dirname,'../../capabilities',name+'.json'),'utf8'));
  assert.ok(instance.paramsSchema.properties.recovery);assert.ok(!instance.paramsSchema.required.includes('recovery'));
  assert.match(instance.formValue.prompt,/恢复输入recovery/);assert.match(instance.formValue.prompt,/不是权威事实/);assert.ok(instance.formValue.prompt.includes('{{input.recovery}}'));
 }
});
test('all native text operations preserve explicit provider limits through safe stage-tagged errors',async()=>{
 new NativePlanetService({load:()=>({call:async()=>{throw {status:429,message:'private-text-token'};}})},{},{}).onModuleInit();
 const input={subject:'topic',level:'beginner',research:{},question:{kind:'single_choice',prompt:'parent',options:[]}};
 for(const name of ['planet','question','similar','review'])await assert.rejects(()=>registrations[name](input,signal()),e=>e.code==='PROVIDER_LIMIT'&&e.failure.stage===(name==='review'?'review':'compose')&&!e.message.includes('private-text-token'));
});
test('native deadlines and explicit user cancellation keep distinct safe classifications',async()=>{
 for(const [name,expected]of [['TimeoutError','TIMEOUT'],['AbortError','CANCELLED']]){
  const controller=new AbortController();new NativePlanetService({load:()=>({call:async()=>{controller.abort(new DOMException('private signal reason',name));throw new Error('transport interrupted');}})},{},{}).onModuleInit();
  await assert.rejects(()=>registrations.planet({subject:'topic'},controller.signal),e=>e.code===expected&&!e.message.includes('private signal'));
 }
});

test('native plugin diagnostics preserve explicit causes without guessing the opaque wrapper cause',()=>{
 const opaque={name:'PluginError',code:'EXECUTION_ERROR',message:'private'};
 assert.equal(nativePluginFailureDiagnostic(opaque).category,'unknown');
 const network=nativePluginFailureDiagnostic({...opaque,originalError:{name:'Error',code:'ECONNRESET',message:'private',cause:{name:'TypeError',message:'private'}}});
 assert.equal(network.category,'network');assert.equal(network.chain[1].at,'$.originalError');assert.equal(network.chain[1].code,'ECONNRESET');
 assert.equal(nativePluginFailureDiagnostic({...opaque,cause:{name:'PlatformApiError',output:{code:'PermissionDenied',message:'private'}}}).category,'platform_rejected');
 assert.equal(nativePluginFailureDiagnostic({...opaque,originalError:{name:'AxiosError',response:{status:429,headers:{authorization:'private'}}}}).category,'http_rejected');
 assert.equal(nativePluginFailureDiagnostic({name:'Error',statusCode:503}).category,'http_error');
 assert.equal(nativePluginFailureDiagnostic({name:'TimeoutError'}).category,'timeout');
 assert.equal(nativePluginFailureDiagnostic({name:'PluginError',code:'INVALID_CONFIG'}).category,'configuration');
 assert.equal(nativePluginFailureDiagnostic({name:'SyntaxError'}).category,'parse_error');
});

test('native plugin diagnostic bounds depth and cycles and never serializes unknown fields or values',()=>{
 const secret='PRIVATE_HEADER_PROMPT_TOKEN',value={name:secret,code:secret,status:secret,message:secret,prompt:secret,headers:{authorization:secret},details:{raw:secret,error:secret},output:{code:secret}};
 value.originalError={name:'Error',cause:value};value.cause={name:'Error',cause:{name:'Error',cause:{name:'Error',code:'ECONNRESET'}}};
 const diagnostic=nativePluginFailureDiagnostic(value),serialized=JSON.stringify(diagnostic);
 assert.equal(diagnostic.category,'unknown');assert.ok(diagnostic.chain.length<=7);assert.ok(diagnostic.chain.every(item=>item.at.split('.').length<=3));
 assert.ok(!serialized.includes(secret));assert.ok(!serialized.includes('ECONNRESET'));
 assert.deepEqual(Object.keys(diagnostic.chain[0]).sort(),['at','category','name']);
 for(const status of ['429',0,200,600,429.5,Infinity])assert.equal(nativePluginFailureDiagnostic({status}).chain[0].status,undefined);
 const throwing={};for(const key of ['name','code','status','cause','originalError','output','details','response'])Object.defineProperty(throwing,key,{get(){throw Error(secret);}});
 assert.equal(nativePluginFailureDiagnostic(throwing).category,'unknown');assert.equal(nativePluginFailureDiagnostic(secret).chain.length,0);
});

test('single-question failure logs only bounded safe diagnostics without adding a model retry',async()=>{
 const secret='PRIVATE_HEADER_PROMPT_TOKEN',failure={name:'PluginError',code:'EXECUTION_ERROR',message:secret,originalError:{name:'PlatformApiError',output:{code:'PermissionDenied',message:secret},headers:{authorization:secret}}};
 let count=0;warnings.length=0;
 new NativePlanetService({load:()=>({call:async()=>{count++;throw failure;}})},{},{}).onModuleInit();
 await assert.rejects(()=>registrations.question({subject:secret,lesson:secret,question:{prompt:secret},research:{}},signal()));
 assert.equal(count,1);assert.equal(warnings.length,1);assert.equal(warnings[0].pluginInstanceId,'keling-learning-question');
 assert.equal(warnings[0].diagnostic.category,'platform_rejected');assert.ok(!JSON.stringify(warnings).includes(secret));
});
