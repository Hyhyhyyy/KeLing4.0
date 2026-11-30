const {test}=require('node:test'),assert=require('node:assert/strict'),{randomUUID,randomBytes}=require('node:crypto');
const {PrismaClient}=require('@prisma/client');
const {saveGenerationReport,listGenerationReports}=require('../src/learning/generationReports');
if(process.env.NODE_ENV!=='test'||!/^file:.*keling-tests-/.test(process.env.DATABASE_URL||''))throw new Error('Use isolated SQLite runner');
const sample=()=>({clientRequestId:randomUUID(),subject:'飞盘',level:'初学者',goal:'规则与玩法',contextMode:'auto',questionCount:12,recovery:{clarification:'想了解团队飞盘',anchorUrls:['https://rules.wfdf.sport/']},failure:{code:'CONTENT_REVIEW_FAILED',stage:'review',reasons:['SOURCE_SUPPORT_MISSING']}});
async function fixture(run){const db=new PrismaClient(),owner=randomUUID(),other=randomUUID(),key=randomBytes(16).toString('hex');try{await run({db,owner,other,key});}finally{await db.agentRun.deleteMany({where:{mode:'PLANET_EXPLORATION_REPORT',OR:[{userId:'planet-report:user:'+owner},{userId:'planet-report:user:'+other},{toolTokenHash:require('node:crypto').createHash('sha256').update('planet-report:guest:'+require('node:crypto').createHash('sha256').update(key).digest('hex')).digest('hex')}]}});await db.$disconnect();}}
test('support report persists real input, is idempotent and is not a completed planet or staff acknowledgement',()=>fixture(async({db,owner})=>{
 const input=sample(),first=await saveGenerationReport(db,input,owner),again=await saveGenerationReport(db,input,owner);assert.deepEqual(again,first);
 assert.equal(first.report.status,'recorded');assert.equal(first.report.subject,'飞盘');assert.deepEqual(first.report.recovery,input.recovery);
 const row=await db.agentRun.findUnique({where:{id:first.report.id}});assert.equal(row.status,'RECORDED');assert.deepEqual(JSON.parse(row.sources),{origin:'user_report',humanAcknowledged:false});
 assert.deepEqual((await listGenerationReports(db,owner)).reports,[first.report]);assert.equal(await db.note.count({where:{userId:owner}}),0);
 await assert.rejects(()=>saveGenerationReport(db,{...input,subject:'音乐剧'},owner),e=>e.code==='REQUEST_CONFLICT');
}));
test('account and guest report lists are isolated and guest access requires a session secret',()=>fixture(async({db,owner,other,key})=>{
 await saveGenerationReport(db,sample(),owner);const guest=await saveGenerationReport(db,sample(),undefined,key);
 assert.equal((await listGenerationReports(db,other)).reports.length,0);assert.deepEqual((await listGenerationReports(db,undefined,key)).reports,[guest.report]);
 assert.equal((await listGenerationReports(db,undefined,'a'.repeat(32))).reports.length,0);
 await assert.rejects(()=>listGenerationReports(db),e=>e.code==='AUTH_REQUIRED');await assert.rejects(()=>saveGenerationReport(db,sample(),undefined,'not-secret'),e=>e.code==='AUTH_REQUIRED');
}));
test('only fixed failure codes are stored and credential/provider objects are rejected',()=>fixture(async({db,owner})=>{
 const a=await saveGenerationReport(db,{...sample(),failure:{code:'SECRET_PROVIDER_TOKEN',reasons:['private prompt'],stage:'private stage'}},owner);
 assert.equal(a.report.failure.code,'MODEL_FAILED');assert.doesNotMatch(JSON.stringify(a),/SECRET_PROVIDER_TOKEN|private prompt|private stage/);
 await assert.rejects(()=>saveGenerationReport(db,{...sample(),credentials:{apiKey:'SECRET'}},owner));
 await assert.rejects(()=>saveGenerationReport(db,{...sample(),failure:{code:'TIMEOUT',message:'private provider error'}},owner));
 await assert.rejects(()=>saveGenerationReport(db,{...sample(),recovery:{clarification:'',anchorUrls:['http://127.0.0.1/private']}},owner));
}));
test('client connection failures retain their origin and never claim a server-confirmed failure',()=>fixture(async({db,owner})=>{
 for(const code of ['CLIENT_NETWORK','CLIENT_TIMEOUT']){const r=await saveGenerationReport(db,{...sample(),failure:{code}},owner);assert.equal(r.report.failure.code,code);assert.match(r.report.failure.message,/尚不能确认|尚不能确认后台/);}
}));
