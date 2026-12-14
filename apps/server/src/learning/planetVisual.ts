import { enabled, workflow } from '../agentarts/capabilities';
import { planetSubstage } from './planetWork';
import type { PlanetDraft,PlanetResearch } from '@keling/shared';
import { AIError } from '../ai/catalog';
import { researchTopic } from './topicResearch';
import { z } from 'zod';
import { collectVisualReferences, fetchPublicReference } from './visualReferences';
import { planetStep } from './planetWork';
import { publicGenerationError } from './generationErrors';

export type VisualReference={sourceId:string;pageUrl:string;imageUrl:string;alt:string};
export type PlanetVisualInput={subject:string;meaning:string;instruction:string;research:PlanetResearch;references:VisualReference[];previousOutput?:string;validationFeedback?:string};
export type PlanetVisualDesign={kind:'character'|'discipline'|'concept';identity:string;mainSubject:{name:string;mapping:'direct'|'analogy';rationale:string;evidence:{sourceId:string;quote:string}[];silhouetteFeature:number;surfaceFeature:number};features:{trait:string;sourceIds:string[]}[];silhouette:string;surface:string;details:string;palette:string[];referenceSourceIds:string[]};
async function agentReferences(selected: {id:string;url:string;title:string}[],signal:AbortSignal) {
 if(!selected.length)return [];
 const rows=z.array(z.object({sourceId:z.string(),pageUrl:z.string().url(),imageUrl:z.string().url().max(2048),alt:z.string().max(500)})).max(3)
   .parse(await workflow('references',{sources:selected.map(({id,url,title})=>({id,url,title}))},signal));
 return Promise.all(rows.map(async row=>{
   if(!selected.some(s=>s.id===row.sourceId&&s.url===row.pageUrl))throw new AIError('INVALID_RESPONSE','参考图来源与检索结果不符');
   const checked=await fetchPublicReference(row.imageUrl,'image',signal);
   return {...row,imageUrl:checked.url};
 }));
}
type Designer=(input:PlanetVisualInput,signal:AbortSignal)=>Promise<unknown>;
let designer:Designer|undefined;
let collectReferences=collectVisualReferences;
export function registerPlanetVisualDesigner(value:Designer|undefined){designer=value;}
export function registerPlanetVisualReferenceCollector(value:typeof collectVisualReferences|undefined){collectReferences=value??collectVisualReferences;}
const visualFailure=(reason:string)=>publicGenerationError({code:'VISUAL_DESIGN_INVALID',failure:{code:'VISUAL_DESIGN_INVALID',reasons:[reason]}},'visual_prepare');
const text=(v:unknown,max:number)=>{if(typeof v!=='string'||!v.trim()||v.length>max)throw new Error('Invalid visual design text');return v.trim();};
export function validatePlanetVisualDesign(raw:unknown,research:PlanetResearch):PlanetVisualDesign{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Invalid visual design');
 const d=raw as Record<string,unknown>,known=new Set(research.sources.map(s=>s.id));
 if(!['character','discipline','concept'].includes(String(d.kind)))throw new Error('Invalid visual design kind');
 if(!Array.isArray(d.features)||d.features.length<2||d.features.length>6)throw new Error('Missing sourced visual features');
 const features=d.features.map(v=>{if(!v||typeof v!=='object'||!Array.isArray(v.sourceIds)||!v.sourceIds.length||v.sourceIds.some((s:unknown)=>typeof s!=='string'||!known.has(s)))throw new Error('Invalid visual feature source');return {trait:text(v.trait,180),sourceIds:[...new Set(v.sourceIds)] as string[]};});
 const anchor=d.mainSubject;
 if(!anchor||typeof anchor!=='object'||Array.isArray(anchor))throw visualFailure('VISUAL_SUBJECT_MISSING');
 const a=anchor as Record<string,unknown>;
 if(!['direct','analogy'].includes(String(a.mapping))||d.kind==='character'&&a.mapping!=='direct')throw visualFailure('VISUAL_FEATURE_MAPPING_INVALID');
 if(!Array.isArray(a.evidence)||a.evidence.length<1||a.evidence.length>3)throw visualFailure('VISUAL_SUBJECT_UNGROUNDED');
 const evidence=a.evidence.map(value=>{if(!value||typeof value!=='object'||typeof value.sourceId!=='string'||!known.has(value.sourceId))throw visualFailure('VISUAL_SUBJECT_UNGROUNDED');const quote=text(value.quote,300);if(!research.sources.find(source=>source.id===value.sourceId)!.snippet.includes(quote))throw visualFailure('VISUAL_SUBJECT_UNGROUNDED');return{sourceId:value.sourceId,quote};});
 const anchorSourceIds=new Set(evidence.map(value=>value.sourceId));
 for(const key of ['silhouetteFeature','surfaceFeature']){const index=a[key];if(!Number.isInteger(index)||Number(index)<0||Number(index)>=features.length||!features[Number(index)].sourceIds.some(id=>anchorSourceIds.has(id)))throw visualFailure('VISUAL_FEATURE_MAPPING_INVALID');}
 const mainSubject:PlanetVisualDesign['mainSubject']={name:text(a.name,100),mapping:a.mapping as 'direct'|'analogy',rationale:text(a.rationale,300),evidence,silhouetteFeature:a.silhouetteFeature as number,surfaceFeature:a.surfaceFeature as number};
 if(!Array.isArray(d.palette)||d.palette.length<1||d.palette.length>6)throw new Error('Invalid visual palette');
 if(!Array.isArray(d.referenceSourceIds)||d.referenceSourceIds.length<1||d.referenceSourceIds.length>2||d.referenceSourceIds.some(v=>typeof v!=='string'||!known.has(v)))throw new Error('Invalid visual reference source');
 return {kind:d.kind as PlanetVisualDesign['kind'],identity:text(d.identity,100),mainSubject,features,silhouette:text(d.silhouette,400),surface:text(d.surface,600),details:text(d.details,400),palette:d.palette.map(v=>text(v,40)),referenceSourceIds:[...new Set(d.referenceSourceIds)] as string[]};
}
export function composePlanetVisualPrompt(design:PlanetVisualDesign,instruction=''){
 const anchor=design.mainSubject;
 const transformation=design.kind==='character'?'画面只有一个近球形的主体：角色本身就是星球。角色的眼睛、嘴与神态直接长在球面上，腹部转译成球壳上的地貌。不能画独立的人形角色站在星球前面或上面，不能把完整头部和身体纵向堆叠成站立造型；肢体只作为球壳边缘很小的凸起。':'星球是悬浮知识世界的称呼，不强制圆球形。主要事物原本的长宽厚比例、轮廓和结构优先，不能为凑球体把扁平器物鼓成圆球。把本体设计为一个连续完整的悬浮世界，地貌仅沿该事物自身结构展开；不能用通用球体、其他运动器材或无关场地替代。';
 const body=`主要事物锁定为「${anchor.name}」（只用于理解要画的对象，绝不写到画面上）。${anchor.mapping==='analogy'?'这是有依据的视觉类比创作，不声称抽象概念存在真实外观。':'采用当前语境下已检索确认的主体原型。'}必须让该事物自身构成星球的主要轮廓和连续地貌，覆盖主体的大部分可见面积，缩成小图仍能识别。轮廓识别特征：${design.features[anchor.silhouetteFeature].trait}；整体轮廓：${design.silhouette}。主要地貌识别特征：${design.features[anchor.surfaceFeature].trait}；地貌与结构：${design.surface}。主体配色：${design.palette.join('、')}。${transformation}1:1正方形，完整悬浮主体约占画面70%，边缘留足空间，干净深海军蓝星空。其他识别特征：${design.features.map(f=>f.trait).join('；')}。细节：${design.details}。对象本色优先，课灵薄荷青和奶油金只作协调辅助。精细平面像素插画，避免写实3D材质。`;
 const composition=design.kind==='character'?'参考图片只用于识别颜色、脸部特征与材质，不沿用参考图的站姿、头身比例或背景。构图检查：一个圆球形角色星球，没有第二颗大球作背景，没有完整站立角色；黄色或其他角色本色覆盖球壳，脸与地貌都属于同一个球体。':'';
 return `${body.slice(0,1700)}\n用户希望的视觉调整（只能在主要事物与当前语境内调整设计）：${instruction.slice(0,800)}\n${composition}\n最终构图约束：只有一个主体；主要事物就是星球本体，不能用普通球体加文字、贴图、小徽章、角落图标、背景摆件或独立小角色代替主题。${design.kind==='character'?'':'器物的真实可辨轮廓与比例优先于球形；未经设计依据支持的其他运动场标线、球门和无关道具一律不添加。'}上述主体与无文字约束优先于装饰偏好。整张图不出现任何文字、字母、数字、题目名称、标语、招牌、标签或水印。所有标牌和表面只画图形，绝不能用写名字来表达主题。`;
}
export async function preparePlanetVisual(draft:PlanetDraft,instruction:string,signal:AbortSignal){
 const activeDesigner:Designer|undefined=enabled('visual')?async(data,active)=>{
  const output=await workflow('visual',data,active);
  // Only two web pages are fetched. Keep all citations for feature and evidence validation.
  if(output && typeof output==='object' && 'referenceSourceIds' in output){
   const ids=output.referenceSourceIds;
   if(Array.isArray(ids) && ids.length>2 && ids.every(id=>data.research.sources.some(source=>source.id===id))){
    return {...output,referenceSourceIds:[...new Set(ids)].slice(0,2)};
   }
  }
  return output;
 }:designer;
 if(!activeDesigner)throw new AIError('NOT_CONFIGURED','形象设计服务尚未连接',503);
 planetStep('visual_prepare','running','visual_search');
 const research=await researchTopic({subject:draft.subject,level:draft.level,goal:draft.meaningAnalysis?.overview.slice(0,140)||draft.goal,contextMode:'general',purpose:'artwork'},signal);
 signal.throwIfAborted();
 if(research.status!=='grounded')throw publicGenerationError({code:research.failure?.code??'VISUAL_RESEARCH_UNAVAILABLE'},'visual_prepare');
 const input:PlanetVisualInput={subject:draft.subject,meaning:draft.meaningAnalysis?.overview||draft.goal,instruction,research,references:[]};
 planetStep('visual_prepare','running','visual_design');
 planetSubstage('visual_prepare_design');let output=await activeDesigner(input,signal),design:PlanetVisualDesign;
 signal.throwIfAborted();planetSubstage('visual_prepare_validate');try{design=validatePlanetVisualDesign(output,research);}catch(error){
  const failure=error instanceof AIError&&error.code==='VISUAL_DESIGN_INVALID'?error:visualFailure('VISUAL_PLAN_INVALID');
  signal.throwIfAborted();planetStep('visual_prepare','running','repairing');planetSubstage('visual_prepare_repair');
  output=await activeDesigner({...input,previousOutput:(JSON.stringify(output)??'null').slice(0,16000),validationFeedback:failure.message+' 请检查mainSubject的mapping、两项从0开始的features索引、这些特征与主体逐字引用sourceId的对应关系，以及source snippet逐字引文。返回完整设计，不改主题、不造引用、不削弱主体形态。'},signal);
  signal.throwIfAborted();planetSubstage('visual_prepare_validate');try{design=validatePlanetVisualDesign(output,research);}catch(finalError){throw finalError instanceof AIError&&finalError.code==='VISUAL_DESIGN_INVALID'?finalError:visualFailure('VISUAL_PLAN_INVALID');}
 }
 signal.throwIfAborted();planetStep('visual_prepare','running','visual_reference');
 planetSubstage('visual_prepare_references');const selected=design.referenceSourceIds.map(id=>research.sources.find(s=>s.id===id)!);
 const references=enabled('references')?await agentReferences(selected,signal):await collectReferences(selected,signal);
 signal.throwIfAborted();planetStep('visual_prepare','running','validating');
 planetSubstage('visual_prepare_prompt');return {prompt:composePlanetVisualPrompt(design,instruction),references,research,design};
}
export type PreparedPlanetVisual=Awaited<ReturnType<typeof preparePlanetVisual>>;
export function planetVisualContext(draft:PlanetDraft){return JSON.stringify([draft.subject,draft.level,draft.goal,draft.meaningAnalysis?.overview||'']);}
