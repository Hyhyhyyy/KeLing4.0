import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CapabilityService, FileService } from '@lark-apaas/fullstack-nestjs-core';
import { registerPlanetArtworkGenerator, registerPlanetVisualDesigner, publicGenerationError } from '../../../vendor/keling-server.cjs';

const PUBLIC_ORIGIN = 'https://ucn5aajxnx7f.feishuapp.com';
const PUBLIC_BUCKET = 'bucket_aadk4xawzf4xg_static';
const PUBLIC_PLUGIN_PATH = /^\/(?:spark\/)?app\/app_17h4dw5jwdg\/runtime\/api\/v1\/storage\/object\/bucket_aadk4xawzf4xg_static\/(.+)$/;
const REVIEW_INSTANCE = 'keling-planet-artwork-review';
const REVIEW_CHECKS = ['subjectMatch','subjectDominance','shapeMatch','textFree','plannedObjectsOnly'] as const;
type ArtworkReviewCheck = typeof REVIEW_CHECKS[number] | 'imageReadable';
const CORRECTIONS: Record<ArtworkReviewCheck,string> = {
  imageReadable:'主体必须完整清晰可辨，避免遮挡、模糊或过暗。',
  subjectMatch:'实际主体必须是原设计指定的主要事物，保留有依据的辨识特征，不能换成通用星球。',
  subjectDominance:'主要事物本身须构成主体轮廓及连续表面，占主体可见面积一半以上，不能只加角落图标或独立摆件。',
  shapeMatch:'严格保留设计所需长宽厚比例、轮廓和结构；非角色器物不要强制球形，扁平器物不要鼓成圆球。',
  textFree:'彻底去掉所有文字、数字、Logo、水印及仿文字乱码，表面仅用图形。',
  plannedObjectsOnly:'去掉原设计未规划或与主题冲突的物体和设施；运动设施与标线须属于本主题项目，不能混用其他项目。',
};

/** Only structured, complete, determinate pixel checks can accept an image. Observations never become instructions. */
export function validatePlanetArtworkReview(value: unknown): { accepted: boolean; failedChecks: ArtworkReviewCheck[] } {
  const invalid = () => publicGenerationError({code:'INVALID_RESPONSE'},'artwork');
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw invalid();
  const output = value as Record<string,unknown>, keys = ['imageReadable',...REVIEW_CHECKS,'observations'];
  if (Object.keys(output).length !== keys.length || keys.some(key=>!Object.prototype.hasOwnProperty.call(output,key)) || typeof output.imageReadable !== 'boolean' || typeof output.observations !== 'string' || !output.observations.trim() || output.observations.length > 1200) throw invalid();
  if (REVIEW_CHECKS.some(key=>typeof output[key] !== 'string' || !['pass','fail','uncertain'].includes(output[key]))) throw invalid();
  const failedChecks: ArtworkReviewCheck[] = output.imageReadable ? [] : ['imageReadable'];
  for (const key of REVIEW_CHECKS) if (output[key] !== 'pass') failedChecks.push(key);
  return {accepted:failedChecks.length === 0,failedChecks};
}

/** SDK call() has no AbortSignal argument. Stop waiting and prevent any next call after this shared deadline. */
function withArtworkSignal<T>(signal: AbortSignal, invoke: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve,reject)=>{
    if (signal.aborted) { reject(signal.reason); return; }
    const cleanup = () => signal.removeEventListener('abort',abort);
    const abort = () => { cleanup(); reject(signal.reason); };
    signal.addEventListener('abort',abort,{once:true});
    Promise.resolve().then(()=>{signal.throwIfAborted();return invoke();}).then(value=>{
      cleanup(); if(signal.aborted) reject(signal.reason); else resolve(value);
    },error=>{cleanup();reject(error);});
  });
}

/** The plugin can return its already-public static object path; private storage paths are not accepted. */
export function normalizePlanetArtworkUrl(value: string): string {
  if (!value || value.length > 2000 || value !== value.trim()) throw new Error('Invalid artwork URL');
  if (value.startsWith('/')) {
    const matched = value.match(PUBLIC_PLUGIN_PATH);
    if (!matched) throw new Error('Unrecognized public artwork path');
    const key = decodeURIComponent(matched[1]);
    if (!/^plugin\/[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(key) || key.length > 1024 || key.includes('..') || key.split('/').some(part => !part || part === '.')) throw new Error('Invalid public artwork key');
    return new URL(value, PUBLIC_ORIGIN).href;
  }
  const url = new URL(value), host = url.hostname.toLowerCase();
  if (url.protocol !== 'https:' || url.username || url.password || !host.includes('.') || host.includes(':') || /^[0-9.]+$/.test(host) || /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(host)) throw new Error('Invalid artwork URL');
  return url.href;
}

/** Unary image plugin output is {images:string[]}; URL stays a public image result. */
@Injectable()
export class NativeArtworkService implements OnModuleInit {
  private readonly logger = new Logger(NativeArtworkService.name);
  constructor(@Inject(CapabilityService) private readonly capabilities: CapabilityService,@Inject(FileService) private readonly files: FileService) {}

  private async artworkReviewUrl(url: string,signal: AbortSignal): Promise<string> {
    const parsed = new URL(url);
    if (!parsed.pathname.includes('/api/v1/storage/object/')) return url;
    // Generated storage outputs are owned by this application's public plugin bucket only.
    const match = PUBLIC_PLUGIN_PATH.exec(parsed.pathname);
    if (parsed.origin !== PUBLIC_ORIGIN || parsed.search || parsed.hash || !match) throw publicGenerationError({code:'INVALID_RESPONSE'},'artwork');
    try { normalizePlanetArtworkUrl(parsed.pathname); } catch { throw publicGenerationError({code:'INVALID_RESPONSE'},'artwork'); }
    const signed = await withArtworkSignal(signal,()=>this.files.from(PUBLIC_BUCKET).createSignedUrl(decodeURIComponent(match[1]),3600));
    try {
      if (typeof signed!=='string' || !signed.startsWith('https://') || signed===url) throw new Error('Missing signed URL');
      return normalizePlanetArtworkUrl(signed);
    } catch { throw publicGenerationError({code:'INVALID_RESPONSE'},'artwork'); }
  }
  onModuleInit(): void {
    registerPlanetVisualDesigner(async (input,signal) => {
      signal.throwIfAborted();
      try {
        const result: unknown = await this.capabilities.load('keling-planet-visual-design').call('textToJson', {
          subject:input.subject, meaning:input.meaning, instruction:input.instruction,
          research:JSON.stringify(input.research), references:JSON.stringify(input.references),
          previousOutput:input.previousOutput??'',validationFeedback:input.validationFeedback??'',
        });
        signal.throwIfAborted();return result;
      } catch (error) {
        this.logger.warn({pluginInstanceId:'keling-planet-visual-design', actionKey:'textToJson', outputMode:'unary', inputKeys:['subject','meaning','instruction','research','references'], error:error instanceof Error?error.name:'UnknownError'});
        throw publicGenerationError(signal.aborted?publicGenerationError(signal.reason,undefined,'CANCELLED'):error,'visual_prepare','ARTWORK_FAILED');
      }
    });
    registerPlanetArtworkGenerator(async (prompt, signal, referenceImages) => {
      const useReferences=!!referenceImages?.length,instanceId=useReferences?'keling-planet-artwork-reference':'keling-planet-artwork',actionKey=useReferences?'imageToImage':'textToImage';
      const deadline = new AbortController(), timer = setTimeout(()=>deadline.abort(new DOMException('Artwork deadline','TimeoutError')),90_000);
      const bounded = AbortSignal.any([signal,deadline.signal]);
      let phase:'generate'|'sign'|'review'='generate',attempt=1;
      try {
        bounded.throwIfAborted();
        try {
          if(useReferences&&(referenceImages!.length>5||referenceImages!.some(url=>url.includes('/api/v1/storage/object/')||normalizePlanetArtworkUrl(url)!==url)))throw new Error('Invalid external visual references');
        }catch{throw publicGenerationError({code:'VISUAL_DESIGN_INVALID'},'visual_prepare');}
        let renderPrompt = prompt;
        for(attempt=1;attempt<=2;attempt++) {
          bounded.throwIfAborted(); phase='generate';
          const result = await withArtworkSignal(bounded,()=>this.capabilities.load(instanceId).call(actionKey,useReferences?{prompt:renderPrompt,referenceImages}:{prompt:renderPrompt}));
          if (!result || typeof result !== 'object' || !('images' in result) || !Array.isArray(result.images) || result.images.length!==1 || typeof result.images[0] !== 'string') throw publicGenerationError({code:'INVALID_RESPONSE'},'artwork');
          let url:string;try{url=normalizePlanetArtworkUrl(result.images[0]);}catch{throw publicGenerationError({code:'INVALID_RESPONSE'},'artwork');}
          phase='sign';const reviewUrl=await this.artworkReviewUrl(url,bounded);
          phase='review';
          // Hydrated ai-image-to-json 1.0.18: unary imageToJson({images:string[],design:string}) -> declared fields.
          const output=await withArtworkSignal(bounded,()=>this.capabilities.load(REVIEW_INSTANCE).call('imageToJson',{images:[reviewUrl],design:prompt}));
          const review=validatePlanetArtworkReview(output);
          if(review.accepted) return url;
          this.logger.warn({pluginInstanceId:REVIEW_INSTANCE,actionKey:'imageToJson',outputMode:'unary',inputKeys:['images','design'],error:'ARTWORK_CONTENT_REJECTED',attempt,failedChecks:review.failedChecks});
          if(attempt===2) throw publicGenerationError({code:'ARTWORK_CONTENT_REJECTED'},'artwork');
          renderPrompt=prompt+'\n本次有限重绘必须修正以下实际图像检查未通过项目：\n'+review.failedChecks.map(key=>CORRECTIONS[key]).join('\n');
        }
        throw publicGenerationError({code:'ARTWORK_CONTENT_REJECTED'},'artwork');
      } catch (error) {
        const safe=publicGenerationError(bounded.aborted?publicGenerationError(bounded.reason,undefined,'CANCELLED'):error,'artwork','ARTWORK_FAILED');
        this.logger.warn({pluginInstanceId:phase==='generate'?instanceId:REVIEW_INSTANCE,actionKey:phase==='generate'?actionKey:'imageToJson',outputMode:'unary',inputKeys:phase==='generate'?(useReferences?['prompt','referenceImages']:['prompt']):['images','design'],phase,attempt,error:safe.code});
        throw safe;
      } finally { clearTimeout(timer); }
    });
  }
}
