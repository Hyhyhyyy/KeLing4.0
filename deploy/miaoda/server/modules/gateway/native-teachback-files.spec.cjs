const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module');
const file=require.resolve('./native-teachback-files.service.ts'),source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,experimentalDecorators:true}}).outputText;
let registered;
const vendor={registerTeachbackFileParser:p=>registered=p,publicTeachbackAttachmentError:e=>Object.assign(new Error('Safe file failure'),{code:e?.name==='TimeoutError'?'TIMEOUT':e?.name==='AbortError'?'CANCELLED':e?.code||'MODEL_FAILED'})};
const mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;const real=mod.require.bind(mod);mod.require=name=>name.includes('keling-server.cjs')?vendor:real(name);mod._compile(source,file);
const {NativeTeachbackFilesService,nativeTeachingFileContent}=mod.exports;
function fixture(result={content:'实际文档正文'},opts={}){
  const calls=[],storage={upload:async(bytes,options)=>{calls.push(['upload',options]);return {filePath:options.filePath,bucketID:'private_default',downloadURL:'https://raw.invalid/not-for-model'};},createSignedUrl:async(path,expires)=>{calls.push(['sign',path,expires]);return opts.signed??'https://signed.example/temporary?signature=opaque';},remove:async(paths)=>{calls.push(['remove',paths]);}};
  const files={getDefaultBucket:async()=>opts.bucket||'private_default',from:bucket=>{calls.push(['bucket',bucket]);return storage;}},capabilities={load:id=>({call:async(action,input)=>{calls.push(['call',id,action,input]);if(opts.error)throw opts.error;return result;}})};
  const service=new NativeTeachbackFilesService(capabilities,files);service.logger={warn:value=>calls.push(['warn',value])};
  return {service,calls,input:{format:'DOCX',bytes:Buffer.from('synthetic'),name:'../../user-name.docx',fileHash:'a'.repeat(64)}};
}
test('parser adapter registers only the official document and real image understanding formats',()=>{
  const f=fixture();f.service.onModuleInit();assert.deepEqual(registered.formats,['DOCX','PNG','JPEG']);assert.equal(registered.publicEnabled,true);
});
test('document adapter uploads to private default storage, signs actual file and consumes real content object',async()=>{
  const f=fixture(),out=await f.service.parse(f.input,new AbortController().signal);
  assert.equal(out.text,'实际文档正文');assert.equal(out.extraction,'text');assert.equal(out.parserVersion,'miaoda-ai-doc-parser-1.0.16');
  const call=f.calls.find(c=>c[0]==='call');assert.deepEqual(call.slice(1),['keling-teachback-document','parseDocToMarkdown',{fileUrl:['https://signed.example/temporary?signature=opaque']}]);
  assert.ok(!JSON.stringify(f.calls).includes('raw.invalid'));assert.ok(!JSON.stringify(f.calls).includes('../../user-name'));
  const upload=f.calls.find(c=>c[0]==='upload')[1];assert.match(upload.filePath,/^teachback-private\/[a-f0-9-]+\.docx$/);assert.deepEqual(f.calls.find(c=>c[0]==='remove')[1],[upload.filePath]);
});
test('images go to imageToJson and expose extraction uncertainty rather than pretend text-layer parsing',async()=>{
  const f=fixture({readable:true,visibleText:'甲→乙',diagramDescription:'箭头从左侧甲指向右侧乙。',uncertainties:'角落小字无法辨认'});
  const out=await f.service.parse({...f.input,format:'PNG'},new AbortController().signal);
  assert.equal(out.extraction,'vision');assert.ok(out.text.includes('【图中文字】'));assert.ok(out.text.includes('角落小字无法辨认'));
  assert.deepEqual(f.calls.find(c=>c[0]==='call').slice(1),['keling-teachback-image','imageToJson',{images:['https://signed.example/temporary?signature=opaque']}]);
});
test('unreadable, empty, wrongly typed or oversized outputs never become extracted content',()=>{
  for(const value of ['just text',{}, {content:''},{content:'a'.repeat(100001)}])assert.throws(()=>nativeTeachingFileContent(value,'DOCX'));
  for(const value of [{readable:false,visibleText:'',diagramDescription:'',uncertainties:'不可辨认'},{readable:true,visibleText:'',diagramDescription:'',uncertainties:''},{readable:'true',visibleText:'内容',diagramDescription:'',uncertainties:''},{readable:true,visibleText:'有字'}])assert.throws(()=>nativeTeachingFileContent(value,'PNG'));
  assert.throws(()=>nativeTeachingFileContent({content:''},'DOCX'),error=>error.code==='NO_TEXT');
  assert.throws(()=>nativeTeachingFileContent({readable:false,visibleText:'',diagramDescription:'',uncertainties:'糊'},'PNG'),error=>error.code==='NO_TEXT');
  assert.throws(()=>nativeTeachingFileContent({content:17},'DOCX'),error=>error.code==='INVALID_RESPONSE');
  assert.throws(()=>nativeTeachingFileContent({content:'x'.repeat(100001)},'DOCX'),error=>error.code==='CONTENT_TOO_LARGE');
});
test('static buckets and invalid signed URLs fail before the model call',async()=>{
  for(const opts of [{bucket:'bucket_public_static'},{signed:'not-a-url'},{signed:'http://plain.example/file'},{signed:'https://username:password@example.com/file'}]){
    const f=fixture(undefined,opts);await assert.rejects(f.service.parse(f.input,new AbortController().signal));assert.equal(f.calls.filter(c=>c[0]==='call').length,0);
  }
});
test('provider failures clean up only their own uploaded file and emit fixed safe log metadata',async()=>{
  const f=fixture(undefined,{error:new Error('PRIVATE_KEY_SENTINEL https://private.invalid')});await assert.rejects(f.service.parse(f.input,new AbortController().signal));
  assert.equal(f.calls.filter(c=>c[0]==='remove').length,1);assert.ok(!JSON.stringify(f.calls.filter(c=>c[0]==='warn')).includes('PRIVATE_KEY_SENTINEL'));
});
test('an already cancelled parse performs neither upload nor model call',async()=>{
  const f=fixture(),controller=new AbortController();controller.abort();await assert.rejects(f.service.parse(f.input,controller.signal),e=>e.code==='CANCELLED');assert.equal(f.calls.filter(c=>c[0]==='upload'||c[0]==='call').length,0);
});
test('capabilities preserve the installed plugin interfaces and bounded schema descriptions',()=>{
  const path=require('node:path'),dir=path.resolve(__dirname,'../../capabilities');
  const doc=JSON.parse(fs.readFileSync(path.join(dir,'keling-teachback-document.json'),'utf8')),image=JSON.parse(fs.readFileSync(path.join(dir,'keling-teachback-image.json'),'utf8'));
  assert.equal(doc.pluginKey,'@official-plugins/ai-doc-parser');assert.equal(doc.pluginVersion,'1.0.16');assert.equal(doc.formValue.fileUrl,'{{input.fileUrl}}');assert.equal(doc.paramsSchema.properties.fileUrl.format,'plugin-file-url');
  assert.equal(image.pluginKey,'@official-plugins/ai-image-to-json');assert.equal(image.pluginVersion,'1.0.18');assert.equal(image.formValue.images,'{{input.images}}');assert.equal(image.formValue.modelID,'2015');assert.deepEqual(image.formValue.modelParams,{temperature:0.5,maxTokens:8192});
  for(const field of image.formValue.jsonStructure)assert.ok(field.paramDescription.length<=500);
});
