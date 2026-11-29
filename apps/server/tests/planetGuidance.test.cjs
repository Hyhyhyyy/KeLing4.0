const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{spawnSync}=require('node:child_process');
test('hosted generation and review retain the same current source-scope checks as server guidance',()=>{
 const r=spawnSync(process.execPath,[path.resolve(__dirname,'../../../scripts/sync-planet-guidance.cjs'),'--check'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr||r.stdout);
});
