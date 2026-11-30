const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'),out=path.join(root,'apps/android/app/src/main/assets/arcade');
fs.mkdirSync(out,{recursive:true});
esbuild.buildSync({entryPoints:[path.join(__dirname,'arcade-player/runner.ts')],outfile:path.join(out,'runner.js'),bundle:true,format:'iife',target:'es2020',minify:true});
fs.copyFileSync(path.join(__dirname,'arcade-player/index.html'),path.join(out,'index.html'));
console.log('Built Android runner from shared deterministic engine.');
