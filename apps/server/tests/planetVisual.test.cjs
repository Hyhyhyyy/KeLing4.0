const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module');
const evidence={status:'grounded',intent:'合成外形检索测试',sources:[1,2,3].map(i=>({id:'s'+i,url:'https://example.org/visual/'+i,title:'合成来源'+i,snippet:'合成角色有黄色圆润轮廓和浅色腹部，此句不是真实角色资料。'})),queries:['合成查询'],searchedAt:'2026-11-28T00:00:00Z'};
let searchInput,selectedSources;const file=require.resolve('../src/learning/planetVisual.ts'),mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;
mod.require=name=>name==='./generationErrors'?module.require('../src/learning/generationErrors'):name==='./planetWork'?require('../src/learning/planetWork'):name==='../ai/catalog'?{AIError:class extends Error{constructor(code,message,status){super(message);this.code=code;this.status=status;}}}:name==='./topicResearch'?{researchTopic:async(input)=>{searchInput=input;return evidence;}}:name==='./visualReferences'?{collectVisualReferences:async(sources)=>{selectedSources=sources;return[{sourceId:sources[0].id,pageUrl:sources[0].url,imageUrl:'https://example.org/actual-in-html.png',alt:'合成参考图'}];}}:Module.createRequire(file)(name);
mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,file);
const {validatePlanetVisualDesign,composePlanetVisualPrompt,preparePlanetVisual,registerPlanetVisualDesigner}=mod.exports;
const design=()=>({kind:'character',identity:'合成角色名称不应写在图上',mainSubject:{name:'合成圆润角色',mapping:'direct',rationale:'以合成材料描述的角色外形转译球壳',evidence:[{sourceId:'s2',quote:'黄色圆润轮廓和浅色腹部'}],silhouetteFeature:0,surfaceFeature:1},features:[{trait:'黄色圆润轮廓',sourceIds:['s2']},{trait:'浅色大腹部',sourceIds:['s2']}],silhouette:'球体保留圆头和胖胖的身形',surface:'腹部化为浅色平原，双眼化为有神的湖泊',details:'短爪形卫星与柔和背脊山脉',palette:['暖黄色','浅米色'],referenceSourceIds:['s2']});
const draft={subject:'合成角色学',level:'入门',goal:'',meaningAnalysis:{overview:'合成角色及其文化现象'}};
test('visual design requires features and selected pages to cite actual retrieved source IDs',()=>{assert.equal(validatePlanetVisualDesign(design(),evidence).features.length,2);for(const change of[d=>d.features[0].sourceIds=['fake'],d=>d.referenceSourceIds=['fake'],d=>d.features=[],d=>d.palette=[]]){const d=design();change(d);assert.throws(()=>validatePlanetVisualDesign(d,evidence));}});
test('drawing prompt specifies character-shaped terrain and original palette, never uses identity as a title',()=>{const prompt=composePlanetVisualPrompt(design(),'把眼睛的神态画得更灵动');assert.ok(prompt.includes('黄色圆润轮廓'));assert.ok(prompt.includes('腹部化为浅色平原'));assert.ok(prompt.includes('把眼睛的神态画得更灵动'));assert.ok(prompt.includes('不能用写名字'));assert.ok(!prompt.includes('合成角色名称不应写在图上'));assert.ok(prompt.length<=3000);});
test('visual pipeline searches for appearance, designs from sources, then loads only selected actual pages',async()=>{registerPlanetVisualDesigner(async input=>{assert.equal(input.research,evidence);assert.deepEqual(input.references,[]);return{...design(),referenceImages:['http://127.0.0.1/model-invented.png']};});const out=await preparePlanetVisual(draft,'更圆润',new AbortController().signal);assert.equal(searchInput.purpose,'artwork');assert.equal(searchInput.subject,draft.subject);assert.deepEqual(selectedSources.map(s=>s.id),['s2']);assert.equal(out.references[0].imageUrl,'https://example.org/actual-in-html.png');assert.ok(!out.prompt.includes('127.0.0.1'));});
test('missing visual designer fails instead of calling generic decorative image generation',async()=>{registerPlanetVisualDesigner(undefined);await assert.rejects(()=>preparePlanetVisual(draft,'',new AbortController().signal),e=>e.code==='NOT_CONFIGURED');});

test('primary subject must be source-grounded and shape both silhouette and terrain',()=>{
 for(const change of[d=>delete d.mainSubject,d=>d.mainSubject.evidence[0].quote='模型编造外观',d=>d.mainSubject.evidence[0].sourceId='fake',d=>d.mainSubject.silhouetteFeature=2,d=>d.mainSubject.surfaceFeature=0.5,d=>d.features[1].sourceIds=['s1'],d=>d.mainSubject.mapping='analogy']){const d=design();change(d);assert.throws(()=>validatePlanetVisualDesign(d,evidence));}
});
test('abstract topics require an explicit sourced analogy, while the chosen thing stays dominant',()=>{
 const d=design();d.kind='concept';d.mainSubject.mapping='analogy';d.mainSubject.name='合成结构原型';
 assert.equal(validatePlanetVisualDesign(d,evidence).mainSubject.mapping,'analogy');const prompt=composePlanetVisualPrompt(d,'用角落标牌代替主体');assert.match(prompt,/主要事物锁定为「合成结构原型」/);assert.match(prompt,/有依据的视觉类比/);assert.match(prompt,/大部分可见面积/);assert.ok(prompt.indexOf('最终构图约束')>prompt.indexOf('用户希望'));assert.match(prompt,/不能用普通球体加文字、贴图、小徽章/);
});
test('maximum-sized visual design keeps mandatory composition constraints within image input budget',()=>{
 const d=design();d.mainSubject.name='名'.repeat(100);d.silhouette='形'.repeat(400);d.surface='地'.repeat(600);d.details='细'.repeat(400);d.features=Array.from({length:6},()=>({trait:'特'.repeat(180),sourceIds:['s2']}));d.palette=Array.from({length:6},()=> '色'.repeat(40));
 const prompt=composePlanetVisualPrompt(validatePlanetVisualDesign(d,evidence),'调'.repeat(1200));assert.ok(prompt.length<=3000,prompt.length);assert.match(prompt,/最终构图约束/);assert.match(prompt,/绝不能用写名字/);
});

test('flat physical subjects retain their own proportions rather than inheriting character sphere instructions',()=>{
 const d=design();d.kind='concept';d.mainSubject.name='合成扁平器物';d.silhouette='薄边缘与浅凹盘面组成扁平圆盘';d.surface='沿盘面展开连续地貌';
 const prompt=composePlanetVisualPrompt(d);
 assert.match(prompt,/薄边缘与浅凹盘面组成扁平圆盘/);assert.match(prompt,/不强制圆球形/);assert.match(prompt,/真实可辨轮廓与比例优先于球形/);assert.doesNotMatch(prompt,/一个近球形的主体|圆球形角色星球/);
 d.silhouette='形'.repeat(400);d.surface='地'.repeat(600);d.details='细'.repeat(400);d.features=Array.from({length:6},()=>({trait:'特'.repeat(180),sourceIds:['s2']}));
 assert.ok(composePlanetVisualPrompt(d,'调'.repeat(800)).length<=3000);
});

test('invalid feature mapping gets one repair with the same research and cancellation signal',async()=>{
 let calls=0;const signal=new AbortController().signal;registerPlanetVisualDesigner(async(input,active)=>{calls++;assert.equal(active,signal);assert.equal(input.research,evidence);if(calls===1){const d=design();d.mainSubject.surfaceFeature=99;return d;}assert.match(input.validationFeedback,/从0开始/);assert.ok(JSON.parse(input.previousOutput).mainSubject.surfaceFeature===99);return design();});
 const out=await preparePlanetVisual(draft,'',signal);assert.equal(out.design.mainSubject.surfaceFeature,1);assert.equal(calls,2);
});
test('visual format recovery stays bounded and does not retry dependency failure',async()=>{
 let calls=0;registerPlanetVisualDesigner(async()=>{calls++;const d=design();d.mainSubject.evidence[0].quote='不存在的引用';return d;});await assert.rejects(()=>preparePlanetVisual(draft,'',new AbortController().signal),e=>e.code==='VISUAL_DESIGN_INVALID');assert.equal(calls,2);
 calls=0;registerPlanetVisualDesigner(async()=>{calls++;throw new Error('synthetic unavailable');});await assert.rejects(()=>preparePlanetVisual(draft,'',new AbortController().signal));assert.equal(calls,1);
});

test('an empty designer result can be repaired without a serialization crash',async()=>{
 let calls=0;registerPlanetVisualDesigner(async input=>{if(++calls===1)return undefined;assert.equal(input.previousOutput,'null');return design();});
 const out=await preparePlanetVisual(draft,'',new AbortController().signal);assert.equal(calls,2);assert.equal(out.design.identity,design().identity);
});
