export type PlanetWorkKind = 'planet' | 'artwork' | 'question' | 'similar';
export type PlanetWorkStepId = 'research' | 'compose' | 'review' | 'visual_prepare' | 'artwork' | 'finalize';
export type PlanetWorkState = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
export type PlanetWorkActivity = 'searching' | 'drafting' | 'validating' | 'reviewing' | 'repairing' | 'visual_search' | 'visual_design' | 'visual_reference' | 'rendering' | 'packaging' | 'reusing_evidence' | 'ready' | 'unavailable';
export const PLANET_WORK_SUBSTAGES = {
  research_queries: { step: 'research', label: '整理检索词与指定来源' },
  research_search: { step: 'research', label: '等待联网检索返回' },
  research_normalize: { step: 'research', label: '规范化检索摘录' },
  research_fallback: { step: 'research', label: '补充检索缺失依据' },
  research_merge: { step: 'research', label: '去重并合并来源' },
  research_assess: { step: 'research', label: '检查来源覆盖与锚点' },
  compose_request: { step: 'compose', label: '等待学习内容生成' },
  compose_normalize: { step: 'compose', label: '规范化题目答案字段' },
  compose_schema: { step: 'compose', label: '检查草稿结构与引用' },
  compose_quality: { step: 'compose', label: '核对题量与题型覆盖' },
  compose_repair: { step: 'compose', label: '等待结构修复返回' },
  review_input: { step: 'review', label: '整理待核对内容' },
  review_request: { step: 'review', label: '等待内容审核返回' },
  review_validate: { step: 'review', label: '核验审核格式与逐字证据' },
  review_format_repair: { step: 'review', label: '修复审核返回格式' },
  review_repair: { step: 'review', label: '修订审核指出的内容' },
  review_recheck: { step: 'review', label: '重新审核修订内容' },
  visual_prepare_queries: { step: 'visual_prepare', label: '整理形象检索词' },
  visual_prepare_search: { step: 'visual_prepare', label: '等待形象资料检索' },
  visual_prepare_normalize: { step: 'visual_prepare', label: '规范化形象资料摘录' },
  visual_prepare_fallback: { step: 'visual_prepare', label: '补充检索形象依据' },
  visual_prepare_merge: { step: 'visual_prepare', label: '合并形象来源' },
  visual_prepare_assess: { step: 'visual_prepare', label: '检查形象资料覆盖' },
  visual_prepare_design: { step: 'visual_prepare', label: '等待形象设计返回' },
  visual_prepare_validate: { step: 'visual_prepare', label: '核对设计特征与引用' },
  visual_prepare_repair: { step: 'visual_prepare', label: '修复形象设计依据' },
  visual_prepare_references: { step: 'visual_prepare', label: '选择参考来源页面' },
  visual_prepare_page: { step: 'visual_prepare', label: '读取公开参考页面' },
  visual_prepare_candidates: { step: 'visual_prepare', label: '提取页面图片候选' },
  visual_prepare_images: { step: 'visual_prepare', label: '读取并核验候选图片' },
  visual_prepare_prompt: { step: 'visual_prepare', label: '整理最终绘图提示词' },
  artwork_request: { step: 'artwork', label: '等待绘图服务返回' },
  artwork_validate: { step: 'artwork', label: '核验生成图片链接' },
  finalize_schema: { step: 'finalize', label: '复核最终草稿结构' },
  finalize_sign: { step: 'finalize', label: '计算摘要并签发预览' },
  finalize_persist: { step: 'finalize', label: '保存生成结果记录' },
} as const;
export type PlanetWorkSubstage = keyof typeof PLANET_WORK_SUBSTAGES;

export interface PlanetWorkStep {
  id: PlanetWorkStepId;
  state: PlanetWorkState;
  activity?: PlanetWorkActivity;
  substage?: PlanetWorkSubstage;
  startedAt?: string;
  finishedAt?: string;
}
export interface PlanetWorkProgress {
  kind: PlanetWorkKind;
  revision: number;
  startedAt: string;
  updatedAt: string;
  steps: PlanetWorkStep[];
}

/** Ignores unknown or malformed progress without affecting the signed learning draft. */
export function parsePlanetWorkProgress(value: unknown): PlanetWorkProgress | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const p = value as Record<string, unknown>;
  const kinds = ['planet', 'artwork', 'question', 'similar'];
  const ids = ['research', 'compose', 'review', 'visual_prepare', 'artwork', 'finalize'];
  const states = ['pending', 'running', 'completed', 'failed', 'skipped'];
  const activities = ['searching', 'drafting', 'validating', 'reviewing', 'repairing', 'visual_search', 'visual_design', 'visual_reference', 'rendering', 'packaging', 'reusing_evidence', 'ready', 'unavailable'];
  const date = (v: unknown): v is string => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v));
  if (!kinds.includes(p.kind as string) || !Number.isSafeInteger(p.revision) || (p.revision as number) < 0 || !date(p.startedAt) || !date(p.updatedAt) || !Array.isArray(p.steps) || p.steps.length < 1 || p.steps.length > ids.length) return undefined;
  const seen = new Set<string>();
  const steps: PlanetWorkStep[] = [];
  for (const value of p.steps) {
    if (!value || typeof value !== 'object') return undefined;
    const step = value as Record<string, unknown>;
    if (!ids.includes(step.id as string) || seen.has(step.id as string) || !states.includes(step.state as string) || (step.activity !== undefined && !activities.includes(step.activity as string)) || (step.startedAt !== undefined && !date(step.startedAt)) || (step.finishedAt !== undefined && !date(step.finishedAt))) return undefined;
    const substage = typeof step.substage === 'string' && Object.prototype.hasOwnProperty.call(PLANET_WORK_SUBSTAGES, step.substage) && PLANET_WORK_SUBSTAGES[step.substage as PlanetWorkSubstage].step === step.id ? step.substage as PlanetWorkSubstage : undefined;
    seen.add(step.id as string);
    steps.push({ ...(substage ? { substage } : {}), id: step.id as PlanetWorkStepId, state: step.state as PlanetWorkState, ...(step.activity === undefined ? {} : { activity: step.activity as PlanetWorkActivity }), ...(step.startedAt === undefined ? {} : { startedAt: step.startedAt as string }), ...(step.finishedAt === undefined ? {} : { finishedAt: step.finishedAt as string }) });
  }
  return { kind: p.kind as PlanetWorkKind, revision: p.revision as number, startedAt: p.startedAt, updatedAt: p.updatedAt, steps };
}
