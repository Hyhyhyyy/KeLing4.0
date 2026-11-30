const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module');
const file=require.resolve('./native-artwork.service.ts'),mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;let generator,designer;const warnings=[];
mod.require=name=>name==='@nestjs/common'?{Inject:()=>()=>{},Injectable:()=>x=>x,Logger:class{warn(value){warnings.push(value);}}}:name.includes('keling-server.cjs')?{publicGenerationError:require('../../../../../apps/server/dist/learning/generationErrors').publicGenerationError,registerPlanetArtworkGenerator:f=>{generator=f;},registerPlanetVisualDesigner:f=>{designer=f;}}:{};
mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,experimentalDecorators:true}}).outputText,file);
const {NativeArtworkService,normalizePlanetArtworkUrl}=mod.exports;
const prefix='/spark/app/app_17h4dw5jwdg/runtime/api/v1/storage/object/bucket_aadk4xawzf4xg_static/';
const origin='https://ucn5aajxnx7f.feishuapp.com';
const flush=async()=>{for(let i=0;i<30;i++)await Promise.resolve();};

test('only the owned public plugin object path becomes a stable HTTPS URL',()=>{
 for(const p of [prefix+'plugin%2F2026%2Fimage_123',prefix.replace('/spark/app/','/app/')+'plugin/image_123.jpg']){
  assert.equal(normalizePlanetArtworkUrl(p),origin+p);assert.equal(normalizePlanetArtworkUrl(origin+p),origin+p);
 }
 assert.equal(normalizePlanetArtworkUrl('https://images.example.org/planet.jpg'),'https://images.example.org/planet.jpg');
});

test('one request immediately returns the first image without review or signing dependencies',async()=>{
 const calls=[];
 new NativeArtworkService({load:id=>{assert.equal(id,'keling-planet-artwork');return{call:async(action,input)=>{calls.push({id,action,input});return{images:[prefix+'plugin%2Ffirst.jpg']};}};}}).onModuleInit();
 assert.equal(await generator('original topic prompt',new AbortController().signal),origin+prefix+'plugin%2Ffirst.jpg');
 assert.deepEqual(calls,[{id:'keling-planet-artwork',action:'textToImage',input:{prompt:'original topic prompt'}}]);
});

test('reference drawing uses exactly one call and preserves the original design',async()=>{
 const calls=[],references=['https://official.example.org/character.png'];
 new NativeArtworkService({load:id=>{assert.equal(id,'keling-planet-artwork-reference');return{call:async(action,input)=>{calls.push({id,action,input});return{images:['https://images.example.org/first.jpg']};}};}}).onModuleInit();
 assert.equal(await generator('sourced main-subject design',new AbortController().signal,references),'https://images.example.org/first.jpg');
 assert.deepEqual(calls,[{id:'keling-planet-artwork-reference',action:'imageToImage',input:{prompt:'sourced main-subject design',referenceImages:references}}]);
 await assert.rejects(()=>generator('topic',new AbortController().signal,[origin+prefix+'plugin/a']),e=>e.code==='VISUAL_DESIGN_INVALID');assert.equal(calls.length,1);
});

test('a later explicit user redraw is one separate call using the new prompt',async()=>{
 const prompts=[];
 new NativeArtworkService({load:id=>{assert.equal(id,'keling-planet-artwork');return{call:async(_action,input)=>{prompts.push(input.prompt);return{images:['https://images.example.org/'+prompts.length+'.jpg']};}};}}).onModuleInit();
 assert.equal(await generator('first design',new AbortController().signal),'https://images.example.org/1.jpg');assert.equal(prompts.length,1);
 assert.equal(await generator('user asks for a flatter disc',new AbortController().signal),'https://images.example.org/2.jpg');assert.deepEqual(prompts,['first design','user asks for a flatter disc']);
});

test('unsafe URLs and private storage paths fail without a second image call',async()=>{
 const invalid=['//evil.example/a',prefix.replace('app_17h4dw5jwdg','app_other')+'plugin/a',prefix.replace('_static','')+'plugin/a',prefix+'private/a',prefix+'plugin/../a',prefix+'plugin%2F..%2Fa',prefix+'plugin%252Fa',prefix+'plugin%2Fa%5Cb',prefix+'plugin/a?token=x',prefix+'plugin/a#top',prefix+'plugin//a',prefix+'plugin/a\n','javascript:alert(1)','http://example.org/a','https://user:pass@example.org/a','https://127.0.0.1/a','https://a.internal/a',origin+prefix.replace('_static','')+'plugin/a','https://other.example.org'+prefix+'plugin/a',origin+prefix+'plugin/a?token=private'];
 for(const value of invalid){
  assert.throws(()=>normalizePlanetArtworkUrl(value));let calls=0;
  new NativeArtworkService({load:()=>({call:async()=>{calls++;return{images:[value]};}})}).onModuleInit();
  await assert.rejects(()=>generator('topic',new AbortController().signal),e=>e.code==='INVALID_RESPONSE');assert.equal(calls,1);
 }
});

test('malformed responses and provider failures retain reasons without automatically regenerating',async()=>{
 for(const result of [null,{},[],{images:[]},{images:['https://images.example.org/1','https://images.example.org/2']},{images:[1]}]){
  let calls=0;new NativeArtworkService({load:()=>({call:async()=>{calls++;return result;}})}).onModuleInit();
  await assert.rejects(()=>generator('topic',new AbortController().signal),e=>e.code==='INVALID_RESPONSE'&&e.failure.stage==='artwork');assert.equal(calls,1);
 }
 for(const [error,code] of [[{status:429,message:'private-provider-text'},'PROVIDER_LIMIT'],[new SyntaxError('private-provider-json'),'INVALID_RESPONSE'],[{code:'ECONNRESET',message:'private-key'},'NETWORK']]){
  let calls=0;warnings.length=0;new NativeArtworkService({load:()=>({call:async()=>{calls++;throw error;}})}).onModuleInit();
  await assert.rejects(()=>generator('private-design',new AbortController().signal),e=>e.code===code&&!e.message.includes('private'));assert.equal(calls,1);
  assert.doesNotMatch(JSON.stringify(warnings),/private-design|private-provider|private-key|https:/);
 }
});

test('cancellation discards a late image and deadline expiration remains a timeout',async()=>{
 let calls=0,finish;const controller=new AbortController();
 new NativeArtworkService({load:()=>({call:async()=>{calls++;return new Promise(resolve=>{finish=resolve;});}})}).onModuleInit();
 const pending=generator('topic',controller.signal);await flush();assert.equal(calls,1);
 const rejected=assert.rejects(pending,e=>e.code==='CANCELLED');controller.abort();await rejected;
 finish({images:['https://images.example.org/late.jpg']});await flush();assert.equal(calls,1);
 await assert.rejects(()=>generator('topic',AbortSignal.abort()),e=>e.code==='CANCELLED');assert.equal(calls,1);
 const timeout=new AbortController();new NativeArtworkService({load:()=>({call:async()=>{timeout.abort(new DOMException('private timer','TimeoutError'));throw new Error('interrupted');}})}).onModuleInit();
 await assert.rejects(()=>generator('topic',timeout.signal),e=>e.code==='TIMEOUT');
});

test('visual planning retains grounded research and verified reference metadata',async()=>{
 let call;const output={kind:'character',features:[]};new NativeArtworkService({load:id=>({call:async(action,input)=>{call={id,action,input};return output;}})}).onModuleInit();
 const input={subject:'角色主题',meaning:'原角色形象',instruction:'把本体变为球体',research:{sources:[{id:'s1'}]},references:[{sourceId:'s1',imageUrl:'https://official.example.org/a.png'}]};
 assert.equal(await designer(input,new AbortController().signal),output);assert.equal(call.id,'keling-planet-visual-design');assert.deepEqual(JSON.parse(call.input.research),input.research);assert.deepEqual(JSON.parse(call.input.references),input.references);
});

test('visual capability and both drawing modes still request a grounded main subject',()=>{
 const path=require('node:path'),capability=name=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../capabilities/'+name+'.json'),'utf8'));
 assert.ok(capability('keling-planet-visual-design').formValue.jsonStructure.some(field=>field.name==='mainSubject'&&field.paramType==='Object'));
 for(const name of ['keling-planet-artwork','keling-planet-artwork-reference'])assert.match(capability(name).formValue.prompt,/主要事物/);
});
