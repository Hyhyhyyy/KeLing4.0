import type { PlanetWorkStepId } from './planetWork';

export type GenerationFailure = {
  code: string;
  category: 'timeout' | 'rate_limit' | 'configuration' | 'access' | 'network' | 'format' | 'sources' | 'review' | 'cancelled' | 'conflict' | 'not_found' | 'input' | 'unknown';
  stage?: PlanetWorkStepId;
  message: string;
  suggestion: string;
  retryable: boolean;
  reasons?: GenerationFailureReason[];
};
/** Fixed public causes only; codes prevent a reason from being attached to an unrelated failure. */
export const generationReasonDefinitions = {
  ANSWER_EXPLANATION_CONFLICT: { codes: ['CONTENT_REVIEW_FAILED'], message: '参考答案与解析或可核对的依据不一致。' },
  ORDER_BASIS_MISSING: { codes: ['CONTENT_REVIEW_FAILED'], message: '排序题缺少可核对的先后关系或共同尺度。' },
  ORDER_NOT_UNIQUE: { codes: ['CONTENT_REVIEW_FAILED'], message: '排序依据存在并列，不能得到唯一顺序。' },
  LESSON_SUPPORT_MISSING: { codes: ['CONTENT_REVIEW_FAILED'], message: '题面或本区讲解没有给足作答所需条件。' },
  SOURCE_SUPPORT_MISSING: { codes: ['CONTENT_REVIEW_FAILED'], message: '部分内容缺少检索资料的支持。' },
  UNCERTAINTY_DROPPED: { codes: ['CONTENT_REVIEW_FAILED'], message: '内容把资料中尚不确定的说法写成了确定事实。' },
  UNIT_MISMATCH: { codes: ['CONTENT_REVIEW_FAILED'], message: '题目、答案或比较依据的单位不一致。' },
  STRUCTURE_FIELDS_INVALID: { codes: ['INVALID_PLANET', 'INVALID_QUESTION'], message: '生成结果缺少必要内容，或内容格式、长度不符合要求。' },
  PLANET_CONTENT_INCOMPLETE: { codes: ['INVALID_PLANET', 'INVALID_QUESTION'], message: '生成结果未完整满足所选题量、题型组合、图谱或引用要求。' },
  QUESTION_OPTIONS_INVALID: { codes: ['INVALID_PLANET', 'INVALID_QUESTION'], message: '题目选项不完整，或参考答案没有对应到有效选项。' },
  QUESTION_DUPLICATED: { codes: ['INVALID_PLANET', 'INVALID_QUESTION'], message: '生成的题目标识、选项或参考答案存在不允许的重复。' },
  REFERENCE_INVALID: { codes: ['INVALID_PLANET', 'INVALID_QUESTION'], message: '生成内容的引用未对应到本次有效资料。' },
  PREREQUISITE_INVALID: { codes: ['INVALID_PLANET', 'INVALID_QUESTION'], message: '区域先修关系或补充练习的关联不符合要求。' },
  GRAPH_INVALID: { codes: ['INVALID_PLANET', 'INVALID_QUESTION'], message: '知识图谱中的知识点或连接有误，或学习顺序出现循环依赖。' },
  CONTENT_TOO_LARGE: { codes: ['INVALID_PLANET', 'INVALID_QUESTION'], message: '生成内容超过了本次星球的容量限制。' },
  REVIEW_QUOTE_MISMATCH: { codes: ['CONTENT_REVIEW_INVALID'], message: '审核引用未能逐字对应到实际材料。' },
  REVIEW_COVERAGE_INCOMPLETE: { codes: ['CONTENT_REVIEW_INVALID'], message: '审核未完整覆盖应检查的题目、区域或知识点。' },
  REVIEW_ORDER_EVIDENCE_INVALID: { codes: ['CONTENT_REVIEW_INVALID'], message: '审核提供的排序依据、比较值或单位无法核对。' },
  REVIEW_FORMAT_INVALID: { codes: ['CONTENT_REVIEW_INVALID'], message: '内容核对结果不完整，或引用没有对应到实际资料，暂时无法确认通过。' },
  VISUAL_SUBJECT_MISSING: { codes: ['VISUAL_DESIGN_INVALID'], message: '形象规划没有明确关键词对应的主要事物。' },
  VISUAL_SUBJECT_UNGROUNDED: { codes: ['VISUAL_DESIGN_INVALID'], message: '主要事物的形象依据未能对应到实际检索资料。' },
  VISUAL_FEATURE_MAPPING_INVALID: { codes: ['VISUAL_DESIGN_INVALID'], message: '形象规划未把有依据的主体特征用于星球轮廓和地貌。' },
  VISUAL_PLAN_INVALID: { codes: ['VISUAL_DESIGN_INVALID'], message: '形象规划的特征、配色或来源字段不完整。' },
} as const;
export type GenerationFailureReason = keyof typeof generationReasonDefinitions;
type Definition = [GenerationFailure['category'], string, string, boolean];
const definitions: Record<string, Definition> = {
  CLIENT_NETWORK: ['network', '本机暂时未能连接到服务，后台任务状态尚不能确认。', '恢复连接后可重新搜索。', true],
  CLIENT_TIMEOUT: ['timeout', '本次等待已结束，尚不能确认后台任务是否完成。', '可稍后重新读取或重新搜索。', true],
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
  ARTWORK_CONTENT_REJECTED: ['review', '生成图片与主题主体、图形或无文字要求不符。', '请重试，或补充主体与外形要求。', true],
  MODEL_FAILED: ['unknown', '生成未完成，服务未返回可确认的具体原因。', '请稍后重试。', true],
  NATIVE_MODEL_FAILED: ['unknown', '模型回应未完成，服务未返回可确认的具体原因。', '请稍后重试。', true],
  PROVIDER_ERROR: ['unknown', '模型服务返回异常，具体原因尚不能确定。', '请稍后重试。', true],
  PLANET_ERROR: ['unknown', '星球操作未完成，具体原因尚不能确定。', '请刷新后重试。', true],
};
export const generationStageLabels: Record<PlanetWorkStepId, string> = { research: '资料检索', compose: '内容生成', review: '内容核对', visual_prepare: '形象资料与设计', artwork: '形象绘制', finalize: '结果整理' };
export function generationFailure(code: unknown, stage?: unknown, reasons?: unknown): GenerationFailure {
  const key = typeof code === 'string' && Object.prototype.hasOwnProperty.call(definitions, code) ? code : 'MODEL_FAILED';
  const [category, message, suggestion, retryable] = definitions[key];
  const safeStage = typeof stage === 'string' && Object.prototype.hasOwnProperty.call(generationStageLabels, stage) ? stage as PlanetWorkStepId : undefined;
  const safeReasons = Array.isArray(reasons) ? [...new Set(reasons.filter((reason): reason is GenerationFailureReason => typeof reason === 'string' && Object.prototype.hasOwnProperty.call(generationReasonDefinitions, reason) && (generationReasonDefinitions[reason as GenerationFailureReason].codes as readonly string[]).includes(key)))].slice(0, 3) : [];
  return { code: key, category, ...(safeStage ? { stage: safeStage } : {}), message: safeReasons.length ? safeReasons.map(reason => generationReasonDefinitions[reason].message).join('') : message, suggestion, retryable, ...(safeReasons.length ? { reasons: safeReasons } : {}) };
}
/** Reconstruct from allowlisted codes; never trust a remote error/message/diagnostic string. */
export function readGenerationFailure(value: unknown, fallbackStage?: PlanetWorkStepId): GenerationFailure {
  const object = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const detail = object.failure && typeof object.failure === 'object' ? object.failure as Record<string, unknown> : undefined;
  return generationFailure(detail?.code ?? object.code, detail?.stage ?? fallbackStage, detail?.reasons);
}
export function generationFailureText(value: GenerationFailure): string {
  const safe = generationFailure(value.code, value.stage, value.reasons);
  return (safe.stage ? generationStageLabels[safe.stage] + '：' : '') + safe.message + safe.suggestion;
}
export function readGenerationWarnings(value: unknown): GenerationFailure[] {
  if (!value || typeof value !== 'object' || !('warnings' in value) || !Array.isArray(value.warnings)) return [];
  return value.warnings.slice(0, 3).map(item => readGenerationFailure({ failure: item }));
}
