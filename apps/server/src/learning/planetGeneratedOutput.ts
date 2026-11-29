import {normalizePlanetText} from '@keling/shared';

/** Remove only alternatives that the existing grader already treats as identical. */
export function normalizeGeneratedQuestionAnswers(raw:unknown):unknown{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return raw;
 const q=raw as Record<string,unknown>;
 if(q.kind!=='fill_blank'||!Array.isArray(q.acceptedAnswers)||q.acceptedAnswers.length>12||q.acceptedAnswers.some(v=>typeof v!=='string'))return raw;
 const seen=new Set<string>();return {...q,acceptedAnswers:(q.acceptedAnswers as string[]).filter(value=>{const key=normalizePlanetText(value);if(seen.has(key))return false;seen.add(key);return true;})};
}
export function normalizeGeneratedPlanetAnswers(raw:unknown):unknown{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return raw;
 const value=raw as Record<string,unknown>;
 if(!Array.isArray(value.regions))return raw;
 return {...value,regions:value.regions.map(region=>region&&typeof region==='object'&&!Array.isArray(region)&&Array.isArray(region.questions)?{...region,questions:region.questions.map(normalizeGeneratedQuestionAnswers)}:region)};
}
