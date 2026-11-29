import type { PlanetWorkStepId } from './planetWork';

export type GenerationFailure = {
  code: string;
  category: 'timeout' | 'rate_limit' | 'configuration' | 'access' | 'network' | 'format' | 'sources' | 'review' | 'cancelled' | 'conflict' | 'not_found' | 'input' | 'unknown';
  stage?: PlanetWorkStepId;
  message: string;
  suggestion: string;
  retryable: boolean;
};
type Definition = [GenerationFailure['category'], string, string, boolean];
const definitions: Record<string, Definition> = {
  TIMEOUT: ['timeout', '这一步等待服务响应超时。', '请稍后重试；减少主题范围也可能缩短等待。', true],
  RATE_LIMITED: ['rate_limit', '当前请求过于频繁。', '请等正在进行的任务结束，稍后再试。', true],
  PROVIDER_LIMIT: ['rate_limit', '模型服务限制了这次请求。', '请稍后重试；持续出现时请检查服务限额。', true],
  NOT_CONFIGURED: ['configuration', '所需模型服务尚未连接或启用。', '请检查模型连接设置，或联系维护者。', false],
  MODEL_NOT_ALLOWED: ['configuration', '所选模型尚未启用或不支持这项操作。', '请选择已启用的模型。', false],
  PROVIDER_AUTH: ['access', '模型服务拒绝了本次访问。', '请检查模型连接权限和凭据配置。', false],
  AUTH_REQUIRED: ['access', '这项操作需要登录账号。', '请登录后继续。', false],
  NETWORK: ['network', '本次未能连接到模型服务。', '请检查网络后重试。', true],
  INVALID_RESPONSE: ['format', '模型没有返回可用的完整结果。', '请重试；也可以把要求描述得更具体。', true],
  INCOMPLETE: ['format', '模型返回的内容不完整。', '请缩小本次内容范围后重试。', true],
  EMPTY_RESPONSE: ['format', '模型返回了空结果。', '请稍后重试。', true],
  RESPONSE_TOO_LARGE: ['format', '模型返回的内容超出了本次处理范围。', '请缩小主题或要求后重试。', true],
  INVALID_PLANET: ['format', '星球的结构、题目或引用未通过检查。', '请补充具体学习范围后重试。', true],
  INVALID_QUESTION: ['format', '新题目的结构、答案或引用未通过检查。', '请调整这道题的要求后重试。', true],
  VISUAL_DESIGN_INVALID: ['format', '模型返回的形象设计或引用不完整。', '请补充主题的外形要求后重试。', true],
  RESEARCH_UNAVAILABLE: ['sources', '联网资料服务未能完成本次检索。', '请稍后重试。', true],
  RESEARCH_INSUFFICIENT: ['sources', '现有检索资料不足以支持这个主题。', '请补充语境、别称、具体用法或学习范围。', true],
  VISUAL_RESEARCH_UNAVAILABLE: ['sources', '没有取得足够的可用形象资料。', '请补充具体角色名或希望表现的外形。', true],
  CONTENT_REVIEW_FAILED: ['review', '生成内容的答案、解释或依据仍未通过核对。', '请补充学习范围或材料后重试。', true],
  CONTENT_REVIEW_INVALID: ['format', '审核结果的格式或证据引用未通过检查。', '请稍后重试；当前内容未获审核通过。', true],
  CONTENT_REVIEW_UNAVAILABLE: ['review', '内容核对未能完成。', '请稍后重试；当前内容未获审核通过。', true],
  CANCELLED: ['cancelled', '这次生成已停止。', '需要时可以重新开始。', true],
  REVISION_CONFLICT: ['conflict', '内容已在另一处更新。', '请刷新后再操作。', true],
  IDEMPOTENCY_CONFLICT: ['conflict', '这次提交与已有请求不一致。', '请刷新后重新提交。', true],
  DRAFT_EXPIRED: ['conflict', '预览已过期、被修改或不属于当前账号。', '请重新生成有效预览。', true],
  NOT_FOUND: ['not_found', '所选内容不存在或当前账号无权访问。', '请回到星球列表重新选择。', false],
  VALIDATION: ['input', '输入内容的格式或长度不符合要求。', '请检查输入后重新提交。', false],
  INVALID_ANSWER: ['input', '本次答案的格式或选项不符合题目要求。', '请检查答案后重新提交。', false],
  ANSWER_LIMIT: ['input', '此星球的作答记录已达到保存上限。', '请查看已有作答记录。', false],
  INVALID_PLANET_RECORD: ['format', '已保存的星球记录未通过完整性检查。', '请联系维护者检查这份记录。', false],
  PRACTICE_LIMIT: ['input', '当前区域的补充练习已达到保存上限。', '请先完成已有练习。', false],
  REGENERATION_LIMIT: ['input', '当前星球的修改记录已达到保存上限。', '请保留当前星球，另建新的学习范围。', false],
  ARTWORK_FAILED: ['unknown', '形象生成未完成，服务未返回可确认的具体原因。', '请稍后重试，或补充外形要求。', true],
  MODEL_FAILED: ['unknown', '生成未完成，服务未返回可确认的具体原因。', '请稍后重试。', true],
  NATIVE_MODEL_FAILED: ['unknown', '模型回应未完成，服务未返回可确认的具体原因。', '请稍后重试。', true],
  PROVIDER_ERROR: ['unknown', '模型服务返回异常，具体原因尚不能确定。', '请稍后重试。', true],
  PLANET_ERROR: ['unknown', '星球操作未完成，具体原因尚不能确定。', '请刷新后重试。', true],
};
export const generationStageLabels: Record<PlanetWorkStepId, string> = { research: '资料检索', compose: '内容生成', review: '内容核对', visual_prepare: '形象资料与设计', artwork: '形象绘制', finalize: '结果整理' };
export function generationFailure(code: unknown, stage?: unknown): GenerationFailure {
  const key = typeof code === 'string' && Object.prototype.hasOwnProperty.call(definitions, code) ? code : 'MODEL_FAILED';
  const [category, message, suggestion, retryable] = definitions[key];
  const safeStage = typeof stage === 'string' && Object.prototype.hasOwnProperty.call(generationStageLabels, stage) ? stage as PlanetWorkStepId : undefined;
  return { code: key, category, ...(safeStage ? { stage: safeStage } : {}), message, suggestion, retryable };
}
/** Reconstruct from allowlisted codes; never trust a remote error/message/diagnostic string. */
export function readGenerationFailure(value: unknown, fallbackStage?: PlanetWorkStepId): GenerationFailure {
  const object = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const detail = object.failure && typeof object.failure === 'object' ? object.failure as Record<string, unknown> : undefined;
  return generationFailure(detail?.code ?? object.code, detail?.stage ?? fallbackStage);
}
export function generationFailureText(value: GenerationFailure): string {
  const safe = generationFailure(value.code, value.stage);
  return (safe.stage ? generationStageLabels[safe.stage] + '：' : '') + safe.message + safe.suggestion;
}
export function readGenerationWarnings(value: unknown): GenerationFailure[] {
  if (!value || typeof value !== 'object' || !('warnings' in value) || !Array.isArray(value.warnings)) return [];
  return value.warnings.slice(0, 3).map(item => readGenerationFailure({ failure: item }));
}
