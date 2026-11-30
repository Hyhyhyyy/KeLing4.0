require('ts-node/register');
const {test}=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const {createArcadeState,stepArcade,replayArcade,arcadeReward}=require('@keling/shared');
const {startArcade,finishArcade}=require('../src/services/arcade');
const {PrismaClient}=require('@prisma/client');
function play(seed,stopAt=16){const s=createArcadeState('runner',seed),inputs=[];while(!s.over){const obstacle=s.runner.obstacles.find(o=>o.type==='spikes'&&o.x+o.width>120);const jump=s.score<stopAt&&obstacle&&obstacle.x<225&&s.runner.y===268;if(jump)inputs.push({tick:s.tick,action:'jump'});stepArcade(s,jump?['jump']:[]);}return {s,inputs};}
test('runner replay matches rendered simulation and rejects truncated or duplicate input',()=>{const {s,inputs}=play(17);assert.ok(s.score>=5);assert.deepEqual(replayArcade('runner',17,s.tick,inputs),s);assert.throws(()=>replayArcade('runner',17,s.tick-1,inputs));assert.throws(()=>replayArcade('runner',17,s.tick,[{tick:0,action:'jump'},{tick:0,action:'jump'}]));assert.equal(arcadeReward(50,9),1);assert.equal(arcadeReward(50,10),0);assert.equal(arcadeReward(50,0),3);});
test('runner finish grants shared account currency once, preserves experience and respects daily cap',async()=>{
 if(process.env.NODE_ENV!=='test'||!/^file:.*keling-tests-/.test(process.env.DATABASE_URL||''))throw new Error('Use isolated test runner');
 const db=new PrismaClient(),userId=randomUUID(),other=randomUUID(),now=new Date();
 try{
  for(const id of [userId,other])await db.user.create({data:{id,email:id+'@runner.test',passwordHash:'synthetic'}});
  const request={kind:'runner',clientRequestId:randomUUID()},run=await startArcade(db,userId,request,now);
  assert.deepEqual(await startArcade(db,userId,request,now),run);
  // Fix a deterministic test seed; production seeds remain server-generated.
  run.seed=17;await db.agentRun.update({where:{id:run.runId},data:{result:JSON.stringify({start:run}),createdAt:new Date(now.getTime()-600000)}});
  const {s,inputs}=play(17),body={ticks:s.tick,inputs};
  await assert.rejects(()=>finishArcade(db,other,run.runId,body,now),e=>e.code==='NOT_FOUND');
  const before=await db.user.findUnique({where:{id:userId}});
  const day=require('@keling/shared').journeyDate(now);
  await db.rewardGrant.create({data:{userId,stableKey:'arcade:'+day+':fixture',kind:'ARCADE',exp:0,crystals:9,ruleVersion:'runner-1',reason:'test quota',sourceId:'fixture'}});
  const receipt=await finishArcade(db,userId,run.runId,body,now);assert.equal(receipt.crystalsGranted,1);assert.equal(receipt.dailyRemaining,0);
  assert.equal((await finishArcade(db,userId,run.runId,body,now)).duplicate,true);
  const after=await db.user.findUnique({where:{id:userId}});assert.equal(after.crystals,before.crystals+1);assert.equal(after.exp,before.exp);
  assert.equal((await db.expeditionAccount.findUnique({where:{userId}})).revision,1);
  await assert.rejects(()=>finishArcade(db,userId,run.runId,{ticks:s.tick-1,inputs},now),e=>e.code==='CONFLICT');
 }finally{await db.agentRun.deleteMany({where:{userId:{in:[userId,other]}}});await db.user.deleteMany({where:{id:{in:[userId,other]}}});await db.$disconnect();}
});
