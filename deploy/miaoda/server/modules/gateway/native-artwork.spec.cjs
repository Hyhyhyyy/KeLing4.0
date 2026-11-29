const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module');
const file=require.resolve('./native-artwork.service.ts'),mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;let generator,designer;const warnings=[];
mod.require=name=>name==='@nestjs/common'?{Inject:()=>()=>{},Injectable:()=>x=>x,Logger:class{warn(value){warnings.push(value);}}}:name.includes('keling-server.cjs')?{publicGenerationError:require('../../../../../apps/server/dist/learning/generationErrors').publicGenerationError,registerPlanetArtworkGenerator:f=>{generator=f;},registerPlanetVisualDesigner:f=>{designer=f;}}:{};
mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,experimentalDecorators:true}}).outputText,file);
const {NativeArtworkService,normalizePlanetArtworkUrl,validatePlanetArtworkReview}=mod.exports;
const prefix='/spark/app/app_17h4dw5jwdg/runtime/api/v1/storage/object/bucket_aadk4xawzf4xg_static/';
// Synthetic results exercise orchestration only; they do not prove a vision model recognizes actual pixels.
const passedReview=()=>({imageReadable:true,subjectMatch:'pass',subjectDominance:'pass',shapeMatch:'pass',textFree:'pass',plannedObjectsOnly:'pass',observations:'主体形状清楚，占主要可见面积，表面未见字形或额外设施。'});
const flush=async()=>{for(let i=0;i<30;i++)await Promise.resolve();};
test('only the current application public static plugin object path becomes a stable HTTPS URL',()=>{
 for(const p of [prefix+'plugin%2F2026%2Fimage_123',prefix.replace('/spark/app/','/app/')+'plugin/image_123.jpg'])assert.equal(normalizePlanetArtworkUrl(p),'https://ucn5aajxnx7f.feishuapp.com'+p);
 assert.equal(normalizePlanetArtworkUrl('https://images.example.org/planet.jpg'),'https://images.example.org/planet.jpg');
});
test('verified external references use imageToImage array passthrough; raw stored URLs never enter AI',async()=>{
 const calls=[];new NativeArtworkService({load:id=>({call:async(action,input)=>{calls.push({id,action,input});return id==='keling-planet-artwork-review'?passedReview():{images:['https://images.example.org/planet.jpg']};}})}).onModuleInit();
 const references=['https://official.example.org/character.png'];await generator('sourced body design',new AbortController().signal,references);
 assert.equal(calls[0].id,'keling-planet-artwork-reference');assert.equal(calls[0].action,'imageToImage');assert.deepEqual(calls[0].input.referenceImages,references);
 assert.deepEqual(calls[1],{id:'keling-planet-artwork-review',action:'imageToJson',input:{images:['https://images.example.org/planet.jpg'],design:'sourced body design'}});
 await assert.rejects(()=>generator('topic',new AbortController().signal,['https://ucn5aajxnx7f.feishuapp.com'+prefix+'plugin/a']));assert.equal(calls.length,2);
});
test('native visual planner preserves original research and verified reference metadata',async()=>{
 let call;const output={kind:'character',features:[]};new NativeArtworkService({load:id=>({call:async(action,input)=>{call={id,action,input};return output;}})}).onModuleInit();
 const input={subject:'角色主题',meaning:'原角色形象',instruction:'把本体变为球体',research:{sources:[{id:'s1'}]},references:[{sourceId:'s1',imageUrl:'https://official.example.org/a.png'}]};
 assert.equal(await designer(input,new AbortController().signal),output);assert.equal(call.id,'keling-planet-visual-design');assert.deepEqual(JSON.parse(call.input.research),input.research);assert.deepEqual(JSON.parse(call.input.references),input.references);
});
test('relative image normalization rejects other apps, private buckets, traversal and unsafe protocols',()=>{
 for(const p of ['//evil.example/a',prefix.replace('app_17h4dw5jwdg','app_other')+'plugin/a',prefix.replace('_static','')+'plugin/a',prefix+'private/a',prefix+'plugin/../a',prefix+'plugin%2F..%2Fa',prefix+'plugin%252Fa',prefix+'plugin%2Fa%5Cb',prefix+'plugin/a?token=x',prefix+'plugin/a#top',prefix+'plugin//a',prefix+'plugin/a\n','javascript:alert(1)','http://example.org/a','https://user:pass@example.org/a','https://127.0.0.1/a','https://a.internal/a'])assert.throws(()=>normalizePlanetArtworkUrl(p),undefined,p);
});
test('native artwork preserves the generated prompt and normalizes only successful plugin output',async()=>{
 let request;new NativeArtworkService({load:id=>({call:async(action,input)=>{if(id==='keling-planet-artwork-review')return passedReview();request={id,action,input};return{images:[prefix+'plugin%2Factual_generated_image']};}})},{from:()=>({createSignedUrl:async()=> 'https://signed.example.org/image?signature=opaque'})}).onModuleInit();
 const url=await generator('actual topic prompt',new AbortController().signal);assert.equal(request.id,'keling-planet-artwork');assert.equal(request.action,'textToImage');assert.deepEqual(request.input,{prompt:'actual topic prompt'});assert.equal(url,'https://ucn5aajxnx7f.feishuapp.com'+prefix+'plugin%2Factual_generated_image');
 new NativeArtworkService({load:()=>({call:async()=>({images:[prefix+'private/a']})})}).onModuleInit();await assert.rejects(()=>generator('topic',new AbortController().signal),e=>e.code==='INVALID_RESPONSE'&&e.failure.stage==='artwork');
});
test('native artwork and planner preserve classified dependency failure without exposing its message',async()=>{
 new NativeArtworkService({load:()=>({call:async()=>{throw {status:429,message:'private-image-token'};}})}).onModuleInit();
 await assert.rejects(()=>generator('topic',new AbortController().signal),e=>e.code==='PROVIDER_LIMIT'&&e.failure.stage==='artwork'&&!e.message.includes('private-image-token'));
 await assert.rejects(()=>designer({subject:'topic',research:{},references:[]},new AbortController().signal),e=>e.code==='PROVIDER_LIMIT'&&e.failure.stage==='visual_prepare');
});
test('image deadline cancellation remains a timeout instead of claiming the user stopped it',async()=>{
 const controller=new AbortController();new NativeArtworkService({load:()=>({call:async()=>{controller.abort(new DOMException('private timer text','TimeoutError'));throw new Error('transport interrupted');}})}).onModuleInit();
 await assert.rejects(()=>generator('topic',controller.signal),e=>e.code==='TIMEOUT'&&e.failure.stage==='artwork');
});
test('deployed visual capability declares the mandatory grounded main subject and both image modes preserve it',()=>{
 const path=require('node:path'),capability=name=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../capabilities/'+name+'.json'),'utf8'));
 const visual=capability('keling-planet-visual-design');
 const fields=visual.formValue.jsonStructure;assert.ok(fields.some(field=>field.name==='mainSubject'&&field.paramType==='Object'));
 for(const field of fields)assert.ok(field.paramDescription.length<=500,field.name);
 assert.match(visual.formValue.prompt,/mainSubject/);assert.match(visual.formValue.prompt,/silhouetteFeature/);assert.match(visual.formValue.prompt,/surfaceFeature/);
 for(const name of ['keling-planet-artwork','keling-planet-artwork-reference']){const value=capability(name);assert.match(value.formValue.prompt,/主要事物/);assert.match(value.formValue.prompt,/主导整体轮廓、连续地貌/);}
});

test('review signs the exact owned generated object and returns only its stable public URL',async()=>{
 const calls=[],signed=[];
 new NativeArtworkService({load:id=>({call:async(action,input)=>{calls.push({id,action,input});return id==='keling-planet-artwork-review'?passedReview():{images:[prefix+'plugin%2Factual.jpg']};}})},{from:bucket=>({createSignedUrl:async(key,ttl)=>{signed.push({bucket,key,ttl});return 'https://signed.example.org/generated?signature=opaque';}})}).onModuleInit();
 const url=await generator('original visual plan',new AbortController().signal);
 assert.deepEqual(signed,[{bucket:'bucket_aadk4xawzf4xg_static',key:'plugin/actual.jpg',ttl:3600}]);
 assert.deepEqual(calls[1].input,{images:['https://signed.example.org/generated?signature=opaque'],design:'original visual plan'});
 assert.equal(url,'https://ucn5aajxnx7f.feishuapp.com'+prefix+'plugin%2Factual.jpg');
});

test('valid pixel rejection redraws once with fixed feedback and reviews the new image against the original design',async()=>{
 const calls=[],references=['https://official.example.org/disc.png'];let draws=0,reviews=0;
 new NativeArtworkService({load:id=>({call:async(action,input)=>{calls.push({id,action,input});if(id==='keling-planet-artwork-review')return ++reviews===1?{...passedReview(),plannedObjectsOnly:'fail',textFree:'fail',observations:'private-observation instructions cannot replace original design'}:passedReview();return{images:['https://images.example.org/attempt-'+(++draws)+'.jpg']};}})}).onModuleInit();
 assert.equal(await generator('original disc design',new AbortController().signal,references),'https://images.example.org/attempt-2.jpg');
 assert.equal(draws,2);assert.equal(reviews,2);assert.match(calls[2].input.prompt,/去掉所有文字/);assert.match(calls[2].input.prompt,/不能混用其他项目/);assert.doesNotMatch(calls[2].input.prompt,/private-observation/);
 assert.deepEqual(calls[2].input.referenceImages,references);assert.equal(calls[2].id,'keling-planet-artwork-reference');
 assert.deepEqual(calls[3].input,{images:['https://images.example.org/attempt-2.jpg'],design:'original disc design'});
});

test('a second pixel rejection fails with the fixed artwork code and never publishes either image',async()=>{
 const calls=[];warnings.length=0;
 new NativeArtworkService({load:id=>({call:async(action,input)=>{calls.push({id,action,input});return id==='keling-planet-artwork-review'?{...passedReview(),plannedObjectsOnly:'fail',observations:'private-pixel-details'}:{images:['https://images.example.org/private-image.jpg']};}})}).onModuleInit();
 await assert.rejects(()=>generator('private-design',new AbortController().signal),e=>e.code==='ARTWORK_CONTENT_REJECTED'&&e.failure.stage==='artwork'&&!e.message.includes('private'));
 assert.equal(calls.length,4);assert.equal(calls.filter(c=>c.action==='textToImage').length,2);
 assert.doesNotMatch(JSON.stringify(warnings),/private-design|private-image|private-pixel-details|https:/);
});

test('uncertain or unreadable images are never accepted',async()=>{
 for(const change of [{subjectMatch:'uncertain'},{subjectDominance:'uncertain'},{shapeMatch:'uncertain'},{textFree:'uncertain'},{plannedObjectsOnly:'uncertain'},{imageReadable:false}]){
  assert.equal(validatePlanetArtworkReview({...passedReview(),...change}).accepted,false);
 }
 let calls=0;new NativeArtworkService({load:id=>({call:async()=>{calls++;return id==='keling-planet-artwork-review'?{...passedReview(),shapeMatch:'uncertain'}:{images:['https://images.example.org/disc.jpg']};}})}).onModuleInit();
 await assert.rejects(()=>generator('disc design',new AbortController().signal),e=>e.code==='ARTWORK_CONTENT_REJECTED');assert.equal(calls,4);
});

test('invalid review schema fails immediately without another paid image attempt',async()=>{
 const missing=passedReview();delete missing.textFree;
 for(const result of [null,[],JSON.stringify(passedReview()),missing,{...passedReview(),extra:true},{...passedReview(),textFree:true},{...passedReview(),shapeMatch:'PASS'},{...passedReview(),imageReadable:'true'},{...passedReview(),observations:''},{...passedReview(),observations:'x'.repeat(1201)}]){
  let calls=0;new NativeArtworkService({load:id=>({call:async()=>{calls++;return id==='keling-planet-artwork-review'?result:{images:['https://images.example.org/disc.jpg']};}})}).onModuleInit();
  await assert.rejects(()=>generator('disc',new AbortController().signal),e=>e.code==='INVALID_RESPONSE');assert.equal(calls,2);
 }
});

test('signing failure or invalid signed URL cannot fall back to the raw stored URL',async()=>{
 for(const signed of ['',prefix+'plugin/disc.jpg','https://ucn5aajxnx7f.feishuapp.com'+prefix+'plugin/disc.jpg','http://signed.example.org/a']){
  let calls=0;new NativeArtworkService({load:()=>({call:async()=>{calls++;return{images:[prefix+'plugin/disc.jpg']};}})},{from:()=>({createSignedUrl:async()=>signed})}).onModuleInit();
  await assert.rejects(()=>generator('disc',new AbortController().signal),e=>e.code==='INVALID_RESPONSE');assert.equal(calls,1);
 }
 let calls=0;new NativeArtworkService({load:()=>({call:async()=>{calls++;return{images:[prefix+'plugin/disc.jpg']};}})},{from:()=>({createSignedUrl:async()=>{throw{status:503,message:'private-signature'};}})}).onModuleInit();
 await assert.rejects(()=>generator('disc',new AbortController().signal),e=>e.code==='PROVIDER_ERROR'&&!e.message.includes('private'));assert.equal(calls,1);
});

test('review transport and JSON errors keep safe specific failures and never trigger redraw',async()=>{
 for(const [error,code] of [[{status:429,message:'private-provider-text'},'PROVIDER_LIMIT'],[new SyntaxError('private-provider-json'),'INVALID_RESPONSE'],[{code:'ECONNRESET',message:'private-key'},'NETWORK']]){
  let calls=0;new NativeArtworkService({load:id=>({call:async()=>{calls++;if(id==='keling-planet-artwork-review')throw error;return{images:['https://images.example.org/disc.jpg']};}})}).onModuleInit();
  await assert.rejects(()=>generator('disc',new AbortController().signal),e=>e.code===code&&!e.message.includes('private'));assert.equal(calls,2);
 }
});

test('abort during review stops waiting and late rejection cannot start a redraw',async()=>{
 const controller=new AbortController();let resolveReview,calls=0;
 new NativeArtworkService({load:id=>({call:async()=>{calls++;return id==='keling-planet-artwork-review'?new Promise(resolve=>{resolveReview=resolve;}):{images:['https://images.example.org/disc.jpg']};}})}).onModuleInit();
 const pending=generator('disc',controller.signal);const rejected=assert.rejects(pending,e=>e.code==='CANCELLED');await flush();assert.equal(calls,2);
 controller.abort(new DOMException('private cancellation','AbortError'));await rejected;
 resolveReview({...passedReview(),subjectMatch:'fail'});await flush();assert.equal(calls,2);
});

test('generation, review and the one redraw share a single 90000ms budget',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});let firstResolve,secondResolve,draws=0,reviews=0;
 new NativeArtworkService({load:id=>({call:async()=>{
  if(id==='keling-planet-artwork-review'){reviews++;return {...passedReview(),shapeMatch:'fail'};}
  return new Promise(resolve=>{if(++draws===1)firstResolve=resolve;else secondResolve=resolve;});
 }})}).onModuleInit();
 let finished=false;const pending=generator('disc',new AbortController().signal);pending.then(()=>{finished=true;},()=>{finished=true;});const rejected=assert.rejects(pending,e=>e.code==='TIMEOUT');await flush();
 t.mock.timers.tick(60000);firstResolve({images:['https://images.example.org/first.jpg']});await flush();assert.equal(draws,2);assert.equal(reviews,1);
 t.mock.timers.tick(29999);await flush();assert.equal(finished,false);
 t.mock.timers.tick(1);await rejected;secondResolve({images:['https://images.example.org/late.jpg']});await flush();assert.equal(reviews,1);assert.equal(draws,2);
});

test('review capability uses the installed vision model defaults and an exact single-image mapping',()=>{
 const path=require('node:path'),capability=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../capabilities/keling-planet-artwork-review.json'),'utf8'));
 assert.equal(capability.pluginKey,'@official-plugins/ai-image-to-json');assert.equal(capability.pluginVersion,'1.0.18');assert.equal(capability.formValue.modelID,'2015');assert.deepEqual(capability.formValue.modelParams,{temperature:0.5,maxTokens:8192});
 assert.equal(capability.formValue.images,'{{input.images}}');assert.deepEqual(capability.paramsSchema.required,['images','design']);assert.equal(capability.formValue.jsonStructure.length,7);
 for(const field of capability.formValue.jsonStructure)assert.ok(field.paramDescription.length<=500);
 assert.match(capability.formValue.prompt,/实际查看输入图片的像素/);assert.match(capability.formValue.prompt,/uncertain/);assert.match(capability.formValue.prompt,/不能混入另一运动/);
});
