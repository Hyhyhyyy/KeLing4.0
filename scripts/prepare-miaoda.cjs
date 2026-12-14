// Package the reviewed KeLing code for Miaoda; no env files or user data are copied.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const esbuild=require(require.resolve('esbuild',{paths:[path.join(root,'apps/web')]}));
function copyDirectory(source, destination) {
 fs.mkdirSync(destination,{recursive:true});
 for(const entry of fs.readdirSync(source,{withFileTypes:true})){
  const from=path.join(source,entry.name),to=path.join(destination,entry.name);
  if(entry.isDirectory())copyDirectory(from,to);
  else if(entry.isFile())fs.copyFileSync(from,to);
  else throw new Error('Unexpected package entry: '+entry.name);
 }
}
async function packagePdfWorker(output){
 // Worker dependencies are not reachable from the platform's main.js tracer.
 // Keep unpdf's dynamic pdfjs import beside the worker in the copied vendor tree.
 const unpdfRoot=path.dirname(path.dirname(require.resolve('unpdf',{paths:[path.join(root,'apps/server')]})));
 copyDirectory(unpdfRoot,path.join(output,'pdf-runtime'));
 await esbuild.build({entryPoints:[path.join(root,'apps/server/src/learning/pdfWorker.ts')],outfile:path.join(output,'pdfWorker.js'),bundle:true,platform:'node',format:'cjs',target:'node22',sourcemap:false,
  plugins:[{name:'pdf-worker-runtime',setup(build){build.onResolve({filter:/^unpdf$/},()=>({path:'./pdf-runtime/dist/index.cjs',external:true}));}}]});
}
async function main(){
 const output=path.resolve(process.argv[2]);
 fs.mkdirSync(output,{recursive:true});
 const deps=Object.keys(require(path.join(root,'apps/server/package.json')).dependencies).filter(x=>x!=='@keling/shared');
 await esbuild.build({entryPoints:[path.join(root,'apps/server/src/index.ts')],outfile:path.join(output,'keling-server.cjs'),bundle:true,platform:'node',format:'cjs',target:'node22',external:[...deps,'uuid'],sourcemap:false});
 await packagePdfWorker(output);
 const schema=fs.readFileSync(path.join(root,'apps/server/prisma/schema.postgresql.prisma'),'utf8').replace('provider = "prisma-client-js"','provider = "prisma-client-js"\n  engineType = "client"');
 fs.writeFileSync(path.join(output,'schema.prisma'),schema);
 copyDirectory(path.join(root,'apps/web/dist'),path.join(output,'web'));
 const files={};
 function hashTree(dir){for(const file of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,file.name);if(file.isDirectory())hashTree(p);else files[path.relative(root,p).replaceAll('\\','/')]=crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}}
 for(const dir of ['apps/server/src','apps/web/src','packages/shared/src','packages/graph-editor/src'])hashTree(path.join(root,dir));
 for(const file of ['packages/graph-editor/index.html','packages/graph-editor/package.json','scripts/build-graph-editor.cjs'])files[file]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
 fs.writeFileSync(path.join(output,'source-manifest.json'),JSON.stringify({source:'Hyhyhyyy/KeLing4.0',generatedAt:new Date().toISOString(),files},null,2)+'\n');
 console.log('Packaged existing server, shared rules and web; no migrations are run.');
}
module.exports={packagePdfWorker};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
