import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CapabilityService, PlatformHttpClientService } from '@lark-apaas/fullstack-nestjs-core';
import { RequestContextService } from '@lark-apaas/nestjs-common';
import { jsonrepair } from 'jsonrepair';
import { registerLearningPlanetGenerator, registerLearningQuestionGenerator, registerLearningSimilarQuestionsGenerator, registerTopicResearchProvider, registerPlanetContentReviewer, publicGenerationError } from '../../../vendor/keling-server.cjs';

const instanceId = 'keling-learning-planet';
const actionKey = 'textToJson';

const diagnosticNames = new Set(['Error','PluginError','PlatformApiError','RateLimitError','NoAvailableModelError','SyntaxError','TypeError','AbortError','TimeoutError','AxiosError','FetchError','AIError']);
const diagnosticCodes = new Set(['EXECUTION_ERROR','INVALID_INPUT','INVALID_OUTPUT','INVALID_CONFIG','ACTION_NOT_FOUND','RATE_LIMIT_EXCEEDED','ResourceExhausted','PermissionDenied','Unauthenticated','no_available_model',
  'UNAUTHORIZED','FORBIDDEN','NOT_CONFIGURED','PROVIDER_AUTH','PROVIDER_LIMIT','PROVIDER_ERROR','INVALID_RESPONSE','INVALID_QUESTION','TIMEOUT','CANCELLED','NETWORK','NATIVE_MODEL_FAILED','MODEL_FAILED','RESEARCH_UNAVAILABLE','CONTENT_REVIEW_UNAVAILABLE',
  'ECONNRESET','ECONNREFUSED','ETIMEDOUT','ENOTFOUND','EAI_AGAIN','ERR_NETWORK','ECONNABORTED','UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_SOCKET']);
function diagnosticField(value: unknown, key: string): unknown {
  if (!value || typeof value !== 'object') return undefined;
  try { return (value as Record<string, unknown>)[key]; } catch { return undefined; }
}
function diagnosticCategory(name: string, code?: string, status?: number): string {
  if (['TIMEOUT','ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT'].includes(code ?? '') || name === 'TimeoutError') return 'timeout';
  if (code === 'CANCELLED' || name === 'AbortError') return 'cancelled';
  if (['NETWORK','ECONNRESET','ECONNREFUSED','ENOTFOUND','EAI_AGAIN','ERR_NETWORK','ECONNABORTED','UND_ERR_SOCKET'].includes(code ?? '')) return 'network';
  if (['INVALID_CONFIG','NOT_CONFIGURED','ACTION_NOT_FOUND'].includes(code ?? '')) return 'configuration';
  if (code === 'INVALID_INPUT') return 'invalid_input';
  if (['INVALID_OUTPUT','INVALID_RESPONSE','INVALID_QUESTION'].includes(code ?? '')) return 'invalid_output';
  if (['RATE_LIMIT_EXCEEDED','ResourceExhausted','PermissionDenied','Unauthenticated','no_available_model','UNAUTHORIZED','FORBIDDEN','PROVIDER_AUTH','PROVIDER_LIMIT'].includes(code ?? '') || ['RateLimitError','NoAvailableModelError'].includes(name)) return 'platform_rejected';
  if (status !== undefined) return status < 500 ? 'http_rejected' : 'http_error';
  if (name === 'PlatformApiError' || code === 'PROVIDER_ERROR') return 'platform_error';
  if (name === 'SyntaxError') return 'parse_error';
  return 'unknown';
}
/** Fixed labels only: no messages, arbitrary codes, URLs, prompts or provider objects. */
export function nativePluginFailureDiagnostic(error: unknown) {
  const chain: { at: string; name: string; code?: string; status?: number; category: string }[] = [];
  const pending = [{ value: error, at: '$', depth: 0 }], seen = new Set<object>();
  while (pending.length && chain.length < 7) {
    const entry = pending.shift()!;
    if (!entry.value || typeof entry.value !== 'object' || seen.has(entry.value)) continue;
    seen.add(entry.value);
    const rawName = diagnosticField(entry.value, 'name');
    const name = typeof rawName === 'string' && diagnosticNames.has(rawName) ? rawName : 'UnknownError';
    const output = diagnosticField(entry.value, 'output');
    const rawCodes = [diagnosticField(entry.value, 'code'), diagnosticField(output, 'code'), diagnosticField(diagnosticField(entry.value, 'details'), 'code')];
    const code = rawCodes.find((value): value is string => typeof value === 'string' && diagnosticCodes.has(value));
    const statuses = [diagnosticField(entry.value, 'status'), diagnosticField(entry.value, 'statusCode'), diagnosticField(diagnosticField(entry.value, 'response'), 'status')];
    const status = statuses.find((value): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 400 && value <= 599);
    chain.push({ at: entry.at, name, ...(code ? { code } : {}), ...(status !== undefined ? { status } : {}), category: diagnosticCategory(name, code, status) });
    if (entry.depth < 2) for (const key of ['originalError', 'cause']) pending.push({ value: diagnosticField(entry.value, key), at: entry.at + '.' + key, depth: entry.depth + 1 });
  }
  return { category: chain.find(item => item.category !== 'unknown')?.category ?? 'unknown', chain };
}

/** Classify only known JSON parsing failures, never generic plugin/auth/quota errors. */
export function isJsonOutputParseFailure(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const value = error as Record<string, unknown>;
  if (value.name === 'SyntaxError' && typeof value.message === 'string' && /(?:JSON|property value)/i.test(value.message)) return true;
  if (value.name !== 'PluginError' || value.code !== 'EXECUTION_ERROR' || !value.details || typeof value.details !== 'object') return false;
  const details = value.details as Record<string, unknown>;
  return typeof details.raw === 'string' && typeof details.error === 'string'
    && /^SyntaxError:/.test(details.error) && /(?:JSON|property value)/i.test(details.error);
}

/** Deterministic syntax-only repair. The server still validates coverage, verbatim evidence and ordering. */
export function repairReviewJson(error: unknown): unknown | undefined {
  if(!isJsonOutputParseFailure(error)||!error||typeof error!=='object')return undefined;
  const value=error as Record<string,unknown>;
  if(value.code!=='EXECUTION_ERROR'||!value.details||typeof value.details!=='object')return undefined;
  const raw=(value.details as Record<string,unknown>).raw;
  if(typeof raw!=='string'||raw.length>262144||!raw.trimStart().startsWith('{'))return undefined;
  try {
    const parsed:unknown=JSON.parse(jsonrepair(raw));
    return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:undefined;
  }catch{return undefined;}
}

/** Schema: hydrated ai-text-to-json 1.0.26, unary {title,story,planetStyleIndex,regions}. */
@Injectable()
export class NativePlanetService implements OnModuleInit {
  private readonly logger = new Logger(NativePlanetService.name);
  constructor(
    @Inject(CapabilityService) private readonly capabilityService: CapabilityService,
    @Inject(PlatformHttpClientService) private readonly platformHttp: PlatformHttpClientService,
    @Inject(RequestContextService) private readonly requestContext: RequestContextService,
  ) {}

  onModuleInit(): void {
    registerLearningSimilarQuestionsGenerator(async(input,signal)=>{
      signal.throwIfAborted();
      const {kind,prompt,options,materials}=input.question;
      try {
        const output:unknown=await this.capabilityService.load('keling-learning-similar-questions').call('textToJson',{
          subject:input.subject,level:input.level,goal:input.goal||'围绕原题知识点迁移练习',contextMode:input.contextMode??'auto',
          research:JSON.stringify(input.research),lesson:input.lesson,
          question:JSON.stringify({kind:kind??'single_choice',prompt,options,...(materials?{materials}:{})}),
          instruction:input.instruction||'生成两道同题型且不同情境的补充练习',
          recovery:input.recovery?JSON.stringify(input.recovery):'',
        });
        signal.throwIfAborted();
        if(!output||typeof output!=='object'||!('questions'in output)||!Array.isArray(output.questions)||output.questions.length!==2||('error'in output&&output.error))throw publicGenerationError({code:'INVALID_QUESTION'},'compose');
        return {questions:output.questions};
      }catch(error){
        this.logger.warn({pluginInstanceId:'keling-learning-similar-questions',actionKey,outputMode:'unary',inputKeys:['subject','level','goal','contextMode','research','lesson','question','instruction'],diagnostic:nativePluginFailureDiagnostic(error)});
        throw publicGenerationError(signal.aborted?publicGenerationError(signal.reason,undefined,'CANCELLED'):error,'compose');
      }
    });
    registerPlanetContentReviewer(async (draft, signal, scopeQuestionId, repair) => {
      signal.throwIfAborted();
      const input={draft:JSON.stringify(draft),scopeQuestionId:scopeQuestionId??'',previousOutput:repair?JSON.stringify(repair.previousOutput):'',validationFeedback:repair?.validationFeedback??''};
      try {
        const output: unknown = await this.capabilityService.load('keling-planet-content-review').call('textToJson',input);
        signal.throwIfAborted();return output;
      } catch (error) {
        if(!signal.aborted){
          const repaired=repairReviewJson(error);if(repaired!==undefined){this.logger.warn({pluginInstanceId:'keling-planet-content-review',actionKey,operation:'repaired-output-json-syntax'});return repaired;}
          if(isJsonOutputParseFailure(error)&&error&&typeof error==='object'&&'details'in error&&error.details&&typeof error.details==='object'&&'raw'in error.details&&typeof error.details.raw==='string'&&error.details.raw.length<=262144){
            // A string deliberately fails the server's object schema, which owns the single bounded repair.
            return error.details.raw;
          }
        }
        this.logger.warn({pluginInstanceId:'keling-planet-content-review', actionKey, outputMode:'unary', inputKeys:['draft','scopeQuestionId','previousOutput','validationFeedback'], diagnostic:nativePluginFailureDiagnostic(error)});
        throw publicGenerationError(signal.aborted?publicGenerationError(signal.reason,undefined,'CANCELLED'):error,'review','CONTENT_REVIEW_UNAVAILABLE');
      }
    });
    // Exact raw-search request and response contract from official ai-search-summary 1.0.14.
    // The SDK applies the existing app/user context; there is no alternative credential or bypass.
    registerTopicResearchProvider(async (query, signal) => {
      signal.throwIfAborted();
      try {
        const response: Response = await this.platformHttp.instance.post(
          '/api/v1/studio/innerapi/integration_apis/call',
          { apiName: 'tool.web_search', userID: this.requestContext.get('userId') ?? '', input: { query } },
          { timeout: 30000, signal },
        );
        signal.throwIfAborted();
        if (!response.ok) throw publicGenerationError({status:response.status},'research','RESEARCH_UNAVAILABLE');
        const body: unknown = await response.json();
        if (!body || typeof body !== 'object' || !('data' in body)
          || !body.data || typeof body.data !== 'object' || !('output' in body.data)) {
          throw publicGenerationError({code:'INVALID_RESPONSE'},'research');
        }
        const output: unknown = body.data.output;
        if (!output || typeof output !== 'object' || !('results' in output) || !Array.isArray(output.results)) {
          throw publicGenerationError({code:'INVALID_RESPONSE'},'research');
        }
        this.logger.log({ operation: 'topic-search', resultCount: output.results.length });
        return output;
      } catch (error) {
        this.logger.warn({ operation: 'topic-search', diagnostic:nativePluginFailureDiagnostic(error) });
        throw publicGenerationError(signal.aborted?publicGenerationError(signal.reason,undefined,'CANCELLED'):error,'research','RESEARCH_UNAVAILABLE');
      }
    });
    registerLearningPlanetGenerator(async (input, signal) => {
      signal.throwIfAborted();
      let output: unknown;
      try {
        output = await this.capabilityService.load(instanceId).call(actionKey, {
          subject: input.subject, level: input.level, goal: input.goal || '建立理解并辨析不同语境',
          research: JSON.stringify(input.research), questionCount: String(input.questionCount ?? 12),
          contextMode: input.contextMode ?? 'auto',
          previousOutput: input.previousOutput ?? '', validationFeedback: input.validationFeedback ?? '',
          recovery:input.recovery?JSON.stringify(input.recovery):'',
        });
        signal.throwIfAborted();
        if (!output || typeof output !== 'object' || Array.isArray(output)) throw publicGenerationError({code:'INVALID_RESPONSE'},'compose');
        const value = output as Record<string, unknown>;
        if (typeof value.title !== 'string' || typeof value.story !== 'string' || typeof value.planetStyleIndex !== 'number' || !Array.isArray(value.regions)) throw publicGenerationError({code:'INVALID_RESPONSE'},'compose');
        return value;
      } catch (error) {
        this.logger.warn({ pluginInstanceId: instanceId, actionKey, outputMode: 'unary', inputKeys: ['subject', 'level', 'goal'], resultType: typeof output, diagnostic:nativePluginFailureDiagnostic(error) });
        throw publicGenerationError(signal.aborted?publicGenerationError(signal.reason,undefined,'CANCELLED'):error,'compose');
      }
    });
    registerLearningQuestionGenerator(async (input, signal) => {
      signal.throwIfAborted();
      try {
        const output: unknown = await this.capabilityService.load('keling-learning-question').call('textToJson', {
          subject: input.subject, level: input.level, goal: input.goal || '理解主题并练习',
          contextMode: input.contextMode ?? 'auto', research: JSON.stringify(input.research),
          lesson: input.lesson, question: JSON.stringify(input.question), instruction: input.instruction,
          recovery:input.recovery?JSON.stringify(input.recovery):'',
        });
        signal.throwIfAborted();
        if (!output || typeof output !== 'object' || !('question' in output)
          || !output.question || typeof output.question !== 'object' || Array.isArray(output.question)) {
          throw publicGenerationError({code:'INVALID_QUESTION'},'compose');
        }
        return output.question;
      } catch (error) {
        this.logger.warn({ pluginInstanceId: 'keling-learning-question', actionKey,
          diagnostic:nativePluginFailureDiagnostic(error) });
        throw publicGenerationError(signal.aborted?publicGenerationError(signal.reason,undefined,'CANCELLED'):error,'compose');
      }
    });
  }
}
