const {test}=require('node:test'),assert=require('node:assert/strict');
const {publicGenerationError}=require('../src/learning/generationErrors');
const {AIError}=require('../src/ai/catalog');
const {generationFailure,readGenerationFailure,generationFailureText,readGenerationWarnings}=require('@keling/shared');
const {generatePlanetArtwork,registerPlanetArtworkGenerator}=require('../src/learning/planetEnhancement');
const secret='synthetic-secret-never-echo';
test('safe failures preserve existing application auth, limits and practice codes before HTTP inference',()=>{
 for(const [code,status]of [['AUTH_REQUIRED',401],['RATE_LIMITED',429],['INVALID_ANSWER',400],['ANSWER_LIMIT',409],['INVALID_PLANET_RECORD',409],['NOT_CONFIGURED',503],['INVALID_PLANET',422]]){
  const safe=publicGenerationError(new AIError(code,secret,status));assert.equal(safe.code,code);assert.ok(!JSON.stringify(safe).includes(secret));
 }
});
test('explicit upstream statuses and names are classified without guessing quota balance or parsing free text',()=>{
 for(const [input,code]of [[{status:429},'PROVIDER_LIMIT'],[{statusCode:403},'PROVIDER_AUTH'],[{name:'TimeoutError'},'TIMEOUT'],[{code:'ECONNRESET'},'NETWORK'],[new SyntaxError(secret),'INVALID_RESPONSE'],[{name:'PluginError',code:'EXECUTION_ERROR',message:'runtime.errors.parseJsonFailed'},'INVALID_RESPONSE'],[{status:503},'PROVIDER_ERROR'],[new Error('timeout invalid json 429 '+secret),'MODEL_FAILED']]){
  const safe=publicGenerationError({...input,message:input.message??secret,name:input.name});assert.equal(safe.code,code);assert.ok(!JSON.stringify(safe).includes(secret));assert.ok(!safe.message.includes('余额不足'));
 }
});
test('opaque wrappers retain confirmed timeout evidence and the most specific inner stage',()=>{
 for(const code of ['MODEL_FAILED','NATIVE_MODEL_FAILED','ARTWORK_FAILED','CONTENT_REVIEW_UNAVAILABLE']){
  const safe=publicGenerationError({code,diagnostic:{stage:'content-review',reason:'timeout'},message:secret},'compose');assert.equal(safe.code,'TIMEOUT');assert.equal(safe.failure.stage,'review');
 }
 assert.equal(publicGenerationError({code:'ARTWORK_FAILED',status:429},'artwork').code,'PROVIDER_LIMIT');
 const nested=publicGenerationError({failure:{code:'PROVIDER_AUTH',stage:'artwork',message:secret},diagnostic:{stage:'content-review'}},'compose');assert.equal(nested.failure.stage,'artwork');
 assert.equal(publicGenerationError(new Error(secret),'review').code,'MODEL_FAILED');
 assert.equal(publicGenerationError({code:'CONTENT_REVIEW_FAILED'},'compose').failure.stage,'review');
 assert.equal(publicGenerationError(new AIError('ARTWORK_FAILED',secret,502)).code,'ARTWORK_FAILED');
});
test('clients rebuild allowlisted text and never trust remote messages, categories or diagnostic contents',()=>{
 const raw={code:'MODEL_FAILED',error:secret,failure:{code:'TIMEOUT',stage:'artwork',message:secret,suggestion:secret,category:'access',retryable:false},diagnostic:{reason:secret}};
 const safe=readGenerationFailure(raw);assert.equal(safe.category,'timeout');assert.equal(safe.retryable,true);assert.match(generationFailureText(safe),/形象绘制.*超时/);assert.ok(!JSON.stringify(safe).includes(secret));
 assert.equal(readGenerationFailure({code:'invented',message:secret}).code,'MODEL_FAILED');assert.equal(generationFailure('constructor','__proto__').stage,undefined);
 assert.equal(readGenerationWarnings({warnings:[raw.failure]}).length,1);assert.ok(!JSON.stringify(readGenerationWarnings({warnings:[raw.failure]})).includes(secret));
});
test('optional image failure carries a warning; required redraw exposes the same safe error and no fake image',async()=>{
 const signal=new AbortController().signal,prepared=async()=>({prompt:'test prompt',references:[]});
 try{
  registerPlanetArtworkGenerator(async()=>{throw {status:429,message:secret,headers:{Authorization:secret}};});
  const out=await generatePlanetArtwork({},signal,'',false,prepared);assert.equal(out.status,'fallback');assert.equal(out.url,undefined);assert.equal(out.warning.code,'PROVIDER_LIMIT');assert.equal(out.warning.stage,'artwork');assert.ok(!JSON.stringify(out).includes(secret));
  await assert.rejects(()=>generatePlanetArtwork({},signal,'',true,prepared),e=>e.code==='PROVIDER_LIMIT'&&!e.message.includes(secret));
  registerPlanetArtworkGenerator(async()=>{throw new Error(secret);});await assert.rejects(()=>generatePlanetArtwork({},signal,'',true,prepared),e=>e.code==='ARTWORK_FAILED');
  registerPlanetArtworkGenerator(async()=> 'http://127.0.0.1/private');await assert.rejects(()=>generatePlanetArtwork({},signal,'',true,prepared),e=>e.code==='INVALID_RESPONSE');
  registerPlanetArtworkGenerator(undefined);assert.equal((await generatePlanetArtwork({},signal)).warning.code,'NOT_CONFIGURED');
 }finally{registerPlanetArtworkGenerator(undefined);}
});
test('safe review and structural reasons survive public errors and repeated job serialization without source text',()=>{
 const {contentReviewError,PlanetDiagnosticError}=require('../src/learning/planetDiagnostics');
 const content=contentReviewError([{code:'UNIT_MISMATCH',reason:secret},{code:'SOURCE_SUPPORT_MISSING',evidence:[{quote:secret}]},{code:secret}],secret);
 let safe=publicGenerationError(content);assert.deepEqual(safe.failure.reasons,['UNIT_MISMATCH','SOURCE_SUPPORT_MISSING']);assert.match(safe.message,/单位不一致/);assert.ok(!JSON.stringify(safe).includes(secret));
 safe=publicGenerationError(JSON.parse(JSON.stringify({code:safe.code,failure:safe.failure})));assert.deepEqual(safe.failure.reasons,['UNIT_MISMATCH','SOURCE_SUPPORT_MISSING']);
 for(const [diagnostic,code,reason]of [[{stage:'structure',reason:'图谱层级关系不能循环'},'INVALID_PLANET','GRAPH_INVALID'],[{stage:'structure',reason:'题目标识或选项重复'},'INVALID_PLANET','QUESTION_DUPLICATED'],[{stage:'content-review',reason:'invalid_result',problems:[{code:'non_verbatim_quote',path:['issues',0,'evidence']}]},'CONTENT_REVIEW_INVALID','REVIEW_QUOTE_MISMATCH']]){
  const failure=publicGenerationError(new PlanetDiagnosticError(code,secret,422,diagnostic)).failure;assert.deepEqual(failure.reasons,[reason]);assert.ok(!JSON.stringify(failure).includes(secret));
 }
 assert.equal(publicGenerationError(new PlanetDiagnosticError('INVALID_PLANET',secret,422,{stage:'structure',reason:secret})).failure.reasons,undefined);
});
test('reason allowlist rejects injection, cross-code mismatches and duplicates in errors and image warnings',()=>{
 const raw={failure:{code:'CONTENT_REVIEW_FAILED',stage:'review',reasons:['UNIT_MISMATCH','UNIT_MISMATCH','SOURCE_SUPPORT_MISSING','ORDER_NOT_UNIQUE','UNCERTAINTY_DROPPED','GRAPH_INVALID',secret,'__proto__'],message:secret}};
 const safe=readGenerationFailure(raw);assert.deepEqual(safe.reasons,['UNIT_MISMATCH','SOURCE_SUPPORT_MISSING','ORDER_NOT_UNIQUE']);assert.ok(!generationFailureText(safe).includes(secret));
 assert.equal(readGenerationFailure({failure:{code:'TIMEOUT',reasons:['UNIT_MISMATCH']}}).reasons,undefined);
 const warning={code:'VISUAL_DESIGN_INVALID',stage:'visual_prepare',reasons:['VISUAL_SUBJECT_UNGROUNDED'],message:secret};assert.match(generationFailureText(readGenerationWarnings({warnings:[warning]})[0]),/主要事物的形象依据/);
 assert.equal(readGenerationFailure({diagnostic:{reason:'UNIT_MISMATCH'},code:'CONTENT_REVIEW_FAILED'}).reasons,undefined);
});

test('media failures preserve known format or reference causes and artwork mismatch has a fixed public explanation',()=>{
 for(const [reason,expected] of [['题面矩形超出画布','STRUCTURE_FIELDS_INVALID'],['题面链接须引用实际检索资料和连续原文','REFERENCE_INVALID']]){const e=publicGenerationError({code:'INVALID_PLANET',diagnostic:{stage:'structure',reason}});assert.deepEqual(e.failure.reasons,[expected]);}
 const e=readGenerationFailure({code:'ARTWORK_CONTENT_REJECTED',error:secret,failure:{code:'ARTWORK_CONTENT_REJECTED',stage:'artwork',message:secret}});assert.match(generationFailureText(e),/生成图片与主题主体/);assert.equal(e.category,'review');assert.ok(!JSON.stringify(e).includes(secret));
});
