import {normalizePlanetText} from '@keling/shared';

function commonChineseInteger(value:string):string|undefined{
 if(!/^(0|[1-9]\d{0,3}|10000)$/.test(value))return;
 const n=Number(value),digits='零一二三四五六七八九';if(n===0)return '零';if(n===10000)return '一万';
 let rest=n,out='',pendingZero=false;
 for(const [power,unit] of [[1000,'千'],[100,'百'],[10,'十'],[1,'']] as const){const count=Math.floor(rest/power);rest%=power;if(count){if(pendingZero)out+='零';out+=(power===10&&count===1&&!out?'':digits[count])+unit;pendingZero=false;}else if(out&&rest)pendingZero=true;}
 return out;
}

/** Remove only alternatives that the existing grader already treats as identical. */
export function normalizeGeneratedQuestionAnswers(raw:unknown):unknown{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return raw;
 let q=raw as Record<string,unknown>;
 // Some structured generators emit empty optional fields. Remove absence only;
 // nonempty or malformed media must still pass the normal source/drawing validator.
 if(q.materials===null){const {materials:_empty,...rest}=q;q=rest;}
 else if(q.materials&&typeof q.materials==='object'&&!Array.isArray(q.materials)){
  const m=q.materials as Record<string,unknown>;
  if(Object.keys(m).every(key=>key==='links'||key==='diagram')){
   const normalized={...m};let changed=false;
   if(Array.isArray(m.links)&&m.links.length===0){delete normalized.links;changed=true;}
   if(m.diagram===null){delete normalized.diagram;changed=true;}
   if(!Object.keys(normalized).length){const {materials:_empty,...rest}=q;q=rest;}
   else if(changed)q={...q,materials:normalized};
  }
 }
 if(q.kind!=='fill_blank'||!Array.isArray(q.acceptedAnswers)||q.acceptedAnswers.length>12||q.acceptedAnswers.some(v=>typeof v!=='string'))return q;
 const seen=new Set<string>(),answers=(q.acceptedAnswers as string[]).filter(value=>{const key=normalizePlanetText(value);if(seen.has(key))return false;seen.add(key);return true;});
 // A bounded, exact notation conversion; not semantic guessing or a grader change.
 for(const value of [...answers]){const chinese=commonChineseInteger(normalizePlanetText(value));if(chinese&&!seen.has(chinese)&&answers.length<12){answers.push(chinese);seen.add(chinese);}}
 return {...q,acceptedAnswers:answers};
}
export function normalizeGeneratedPlanetAnswers(raw:unknown):unknown{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return raw;
 const value=raw as Record<string,unknown>;
 if(!Array.isArray(value.regions))return raw;
 return {...value,regions:value.regions.map(region=>region&&typeof region==='object'&&!Array.isArray(region)&&Array.isArray(region.questions)?{...region,questions:region.questions.map(normalizeGeneratedQuestionAnswers)}:region)};
}
