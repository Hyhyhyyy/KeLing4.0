import { generationFailure, GenerationFailure, PlanetWorkStepId } from '@keling/shared';
import { AIError } from '../ai/catalog';

class PublicGenerationError extends AIError {
  constructor(readonly failure: GenerationFailure, status: number) { super(failure.code, failure.message + failure.suggestion, status); }
}
const record = (value: unknown): Record<string, unknown> => value && typeof value === 'object' ? value as Record<string, unknown> : {};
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
  const mapped = generationFailure(code, safeStage);
  const failure = mapped.code === 'MODEL_FAILED' && code !== 'MODEL_FAILED' ? generationFailure(fallbackCode, safeStage) : mapped;
  const httpStatus = failure.category === 'input' ? 400 : failure.category === 'not_found' ? 404 : failure.category === 'conflict' || failure.category === 'cancelled' ? 409 : failure.category === 'rate_limit' ? 429 : failure.category === 'timeout' ? 504 : failure.category === 'format' || failure.code === 'CONTENT_REVIEW_FAILED' ? 422 : failure.category === 'configuration' ? 503 : error instanceof AIError && Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 502;
  return new PublicGenerationError(failure, httpStatus);
}
