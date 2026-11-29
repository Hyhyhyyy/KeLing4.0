import { generationFailure, GenerationFailure, PlanetWorkStepId } from '@keling/shared';
import { AIError } from '../ai/catalog';
import {questionMediaValidationReasons} from './questionMedia';

class PublicGenerationError extends AIError {
  constructor(readonly failure: GenerationFailure, status: number) { super(failure.code, failure.message + failure.suggestion, status); }
}
const record = (value: unknown): Record<string, unknown> => value && typeof value === 'object' ? value as Record<string, unknown> : {};
const structureReasons:Record<string,string>={
 ...Object.fromEntries(questionMediaValidationReasons.map(message=>[message,message==='题面链接须引用实际检索资料和连续原文'?'REFERENCE_INVALID':'STRUCTURE_FIELDS_INVALID'])),
 '星球对象格式无效':'STRUCTURE_FIELDS_INVALID','星球文字长度无效':'STRUCTURE_FIELDS_INVALID','星球标识无效':'STRUCTURE_FIELDS_INVALID','星球内容数量无效':'PLANET_CONTENT_INCOMPLETE','星球数值无效':'STRUCTURE_FIELDS_INVALID','生成时间无效':'STRUCTURE_FIELDS_INVALID','题型无效':'STRUCTURE_FIELDS_INVALID','生成内容只能是待核验练习':'STRUCTURE_FIELDS_INVALID',
 '选项序号不能重复':'QUESTION_OPTIONS_INVALID','选择题选项不完整，未保存，请重试':'QUESTION_OPTIONS_INVALID','题目标识或选项重复':'QUESTION_DUPLICATED','填空参考答案重复':'QUESTION_DUPLICATED',
 '引用必须指向本次检索资料':'REFERENCE_INVALID','参考网址无效':'REFERENCE_INVALID','检索状态无效':'REFERENCE_INVALID','检索资料重复':'REFERENCE_INVALID','相似碎片必须附带本次有效检索资料和原题标识':'REFERENCE_INVALID','相似碎片必须引用本次检索资料':'REFERENCE_INVALID',
 '区域先修关系必须指向前面的有效区域':'PREREQUISITE_INVALID','相似碎片必须关联本区域的练习':'PREREQUISITE_INVALID','相似碎片关联不能循环':'PREREQUISITE_INVALID','初次星球生成不能冒充后续搜索的补充练习':'PREREQUISITE_INVALID',
 '图谱节点标识重复':'GRAPH_INVALID','图谱关系节点无效':'GRAPH_INVALID','图谱关系类型无效':'GRAPH_INVALID','图谱关系重复':'GRAPH_INVALID','图谱层级关系不能循环':'GRAPH_INVALID',
 '星球内容过大':'CONTENT_TOO_LARGE','每区基础练习数量须为 1 至 6 道':'PLANET_CONTENT_INCOMPLETE','模型未完整生成所选题量、多样题型、知识图谱或资料依据，未保存，请重试':'PLANET_CONTENT_INCOMPLETE',
};
function safeDiagnosticReasons(diagnostic:Record<string,unknown>):string[]{
 if(diagnostic.stage==='structure'&&typeof diagnostic.reason==='string'&&Object.prototype.hasOwnProperty.call(structureReasons,diagnostic.reason))return [structureReasons[diagnostic.reason]];
 if(diagnostic.stage!=='content-review')return [];
 if(diagnostic.reason==='content_issues'&&Array.isArray(diagnostic.issueCodes))return diagnostic.issueCodes.filter((v):v is string=>typeof v==='string');
 if(diagnostic.reason!=='invalid_result'||!Array.isArray(diagnostic.problems))return [];
 return diagnostic.problems.map(problem=>{const code=record(problem).code;
  if(code==='non_verbatim_quote')return 'REVIEW_QUOTE_MISMATCH';
  if(code==='coverage_mismatch'||code==='option_coverage_mismatch')return 'REVIEW_COVERAGE_INCOMPLETE';
  if(['unsupported_shape','invalid_unit','circular_order_evidence','value_absent_from_quote','unsupported_basis_removed'].includes(String(code)))return 'REVIEW_ORDER_EVIDENCE_INVALID';
  return 'REVIEW_FORMAT_INVALID';
 });
}
/** Classify explicit SDK/error fields only. Raw messages, bodies, headers and causes never leave here. */
export function publicGenerationError(error: unknown, stage?: PlanetWorkStepId, fallbackCode = 'MODEL_FAILED'): AIError & { failure: GenerationFailure } {
  const value = record(error), existing = record(value.failure), diagnostic = record(value.diagnostic);
  let code = typeof existing.code === 'string' ? existing.code : typeof value.code === 'string' ? value.code : '';
  const codeStage:PlanetWorkStepId|undefined = code.startsWith('CONTENT_REVIEW_') ? 'review' : ['INVALID_PLANET','INVALID_QUESTION'].includes(code) ? 'compose' : ['RESEARCH_INSUFFICIENT','RESEARCH_UNAVAILABLE'].includes(code) ? 'research' : ['VISUAL_RESEARCH_UNAVAILABLE','VISUAL_DESIGN_INVALID'].includes(code) ? 'visual_prepare' : code==='ARTWORK_FAILED' ? 'artwork' : undefined;
  const safeStage = generationFailure('', existing.stage).stage ?? (diagnostic.stage === 'content-review' ? 'review' : diagnostic.stage === 'structure' ? 'compose' : generationFailure('', diagnostic.stage).stage) ?? codeStage ?? stage;
  const status = [value.status, value.statusCode, record(value.response).status, record(value.details).status].find(status => typeof status === 'number' && Number.isInteger(status)) as number | undefined;
  const recognized = !!code && generationFailure(code).code === code && generationFailure(code).category !== 'unknown' && !['CONTENT_REVIEW_UNAVAILABLE','RESEARCH_UNAVAILABLE'].includes(code);
  if (recognized) { /* Existing application classifications are more specific than HTTP status. */ }
  else if (diagnostic.reason === 'timeout' || value.name === 'TimeoutError' || ['ETIMEDOUT', 'ECONNABORTED'].includes(code)) code = 'TIMEOUT';
  else if (value.name === 'AbortError' || diagnostic.reason === 'cancelled') code = 'CANCELLED';
  else if (status === 429 || value.name === 'RateLimitError' || code === 'RATE_LIMIT_EXCEEDED') code = 'PROVIDER_LIMIT';
  else if ([401, 403].includes(status ?? 0) || ['UNAUTHORIZED', 'FORBIDDEN'].includes(code)) code = 'PROVIDER_AUTH';
  else if (['ECONNRESET', 'ENOTFOUND', 'EAI_AGAIN', 'ECONNREFUSED', 'UND_ERR_CONNECT_TIMEOUT'].includes(code)) code = code === 'UND_ERR_CONNECT_TIMEOUT' ? 'TIMEOUT' : 'NETWORK';
  else if (value.name === 'SyntaxError' || code === 'EXECUTION_ERROR' && value.message === 'runtime.errors.parseJsonFailed') code = 'INVALID_RESPONSE';
  else if (!(error instanceof AIError) && status && status >= 500 && status <= 599) code = 'PROVIDER_ERROR';
  const mapped = generationFailure(code, safeStage, [...(Array.isArray(existing.reasons)?existing.reasons:[]),...safeDiagnosticReasons(diagnostic)]);
  const failure = mapped.code === 'MODEL_FAILED' && code !== 'MODEL_FAILED' ? generationFailure(fallbackCode, safeStage) : mapped;
  const httpStatus = failure.category === 'input' ? 400 : failure.category === 'not_found' ? 404 : failure.category === 'conflict' || failure.category === 'cancelled' ? 409 : failure.category === 'rate_limit' ? 429 : failure.category === 'timeout' ? 504 : failure.category === 'format' || failure.code === 'CONTENT_REVIEW_FAILED' ? 422 : failure.category === 'configuration' ? 503 : error instanceof AIError && Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 502;
  return new PublicGenerationError(failure, httpStatus);
}
