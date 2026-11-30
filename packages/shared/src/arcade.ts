export const ARCADE_RULES = { version: 1, fps: 60, maxTicks: 18000, width: 960, height: 360, ground: 300, birdX: 120, birdSize: 32, dailyCap: 10, roundCap: 3 } as const;
export type ArcadeInput = { tick: number; action: 'jump' };
export type ArcadeObstacle = { id: number; x: number; width: number; height: number; y: number; type: 'meteor' | 'spikes'; passed: boolean };
export type ArcadeState = { kind: 'runner'; seed: number; tick: number; over: boolean; score: number; random: number; runner: { y: number; vy: number; obstacles: ArcadeObstacle[]; nextSpawn: number; serial: number } };
export function createArcadeState(kind: 'runner', seed: number): ArcadeState {
  if(kind!=='runner'||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw new Error('Invalid arcade seed');
  return {kind,seed,tick:0,over:false,score:0,random:seed>>>0,runner:{y:268,vy:0,obstacles:[],nextSpawn:90,serial:0}};
}
function random(s:ArcadeState){s.random=(Math.imul(s.random,1664525)+1013904223)>>>0;return s.random/4294967296;}
/** Mutates state once per fixed 1/60 second. Inputs use the pre-step tick. */
export function stepArcade(s:ArcadeState,actions:readonly string[]=[]):ArcadeState {
  if(s.over)return s;
  const r=s.runner;
  if(actions.includes('jump')&&r.y===268){r.vy=-12.5;}
  r.vy+=0.62;r.y=Math.min(268,r.y+r.vy);if(r.y===268)r.vy=0;
  const speed=Math.min(8,5+s.tick/3600);
  if(s.tick>=r.nextSpawn){const meteor=random(s)<0.28; const width=meteor?38:32+Math.floor(random(s)*18);r.obstacles.push({id:++r.serial,x:980,width,height:meteor?38:42,y:meteor?216:258,type:meteor?'meteor':'spikes',passed:false});r.nextSpawn=s.tick+95+Math.floor(random(s)*45);}
  for(const o of r.obstacles){o.x-=speed;if(126<o.x+o.width-4&&146>o.x+4&&r.y+6<o.y+o.height-4&&r.y+26>o.y+4)s.over=true;if(!o.passed&&o.x+o.width<120){o.passed=true;s.score++;}}
  r.obstacles=r.obstacles.filter(o=>o.x+o.width>0);s.tick++;if(s.tick>=ARCADE_RULES.maxTicks)s.over=true;return s;
}
export function replayArcade(kind:'runner',seed:number,ticks:number,inputs:readonly ArcadeInput[]):ArcadeState {
  if(!Number.isInteger(ticks)||ticks<1||ticks>ARCADE_RULES.maxTicks||inputs.length>1800)throw new Error('Invalid replay length');
  let last=-1;for(const input of inputs){if(input.action!=='jump'||!Number.isInteger(input.tick)||input.tick<=last||input.tick<0||input.tick>=ticks)throw new Error('Invalid replay input');last=input.tick;}
  const s=createArcadeState(kind,seed);let next=0;
  while(s.tick<ticks&&!s.over){const jump=inputs[next]?.tick===s.tick;if(jump)next++;stepArcade(s,jump?['jump']:[]);}
  if(s.tick!==ticks||next!==inputs.length||!s.over)throw new Error('Replay must end at the actual terminal tick');return s;
}
export function arcadeReward(score:number,alreadyGranted:number){return Math.max(0,Math.min(ARCADE_RULES.roundCap,Math.floor(score/5),ARCADE_RULES.dailyCap-alreadyGranted));}
