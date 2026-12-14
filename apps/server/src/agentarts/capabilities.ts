import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import { AIError } from '../ai/catalog';
import { readRuntimeStream } from './runtime';

import { enabled, workflowModel, configured, type Capability } from './settings';
import type {NativeAiMessage} from '../ai/native';
export {enabled, workflowModel, configured} from './settings';
export const taskContext = new AsyncLocalStorage<string>();
export async function workflow(action: Capability, payload: unknown, signal: AbortSignal) {
  const prefix = 'AGENTARTS_' + action.toUpperCase();
  const url = process.env[prefix + '_URL'];
  const key = process.env[prefix + '_KEY'];
  if (!enabled(action) || !url || !key || !configured(action)) {
    throw new AIError('NOT_CONFIGURED', '请核对 AgentArts 工作流地址及授权', 503);
  }
  const session = randomUUID();
  const active = AbortSignal.any([signal, AbortSignal.timeout(120000)]);
  const started = Date.now();
  const audit = {executionId:undefined as string|undefined,action, session, taskId:taskContext.getStore(), model:workflowModel(action), version:process.env[prefix+'_VERSION']};
  let status = 'failed';
  try {
    active.throwIfAborted();
    const response = await fetch(url, {
      method:'POST', redirect:'error', signal:active,
      headers:{'Content-Type':'application/json', Authorization:'Bearer '+key,
        'x-hw-agentarts-session-id':session, 'X-Request-Id':session, 'X-Invoke-Mode':'published'},
      body:JSON.stringify({inputs:{action, payload:JSON.stringify(payload), requestId:session}})
    });
    if (!response.ok || !response.body) {
      const code = response.status===429 ? 'PROVIDER_LIMIT' : [401,403].includes(response.status) ? 'PROVIDER_AUTH' : 'PROVIDER_ERROR';
      throw new AIError(code, 'AgentArts 调用失败，HTTP '+response.status);
    }
    const raw = await readRuntimeStream(response.body, event => { if(event.executionId)audit.executionId=event.executionId; }, 'result');
    active.throwIfAborted();
    const result = JSON.parse(raw);
    if (!result || typeof result !== 'object') throw new Error();
    status = 'received';
    return normalizeWorkflowOutput(action, result);
  } catch (error) {
    if (error instanceof AIError) { status=error.code; throw error; }
    status=active.aborted?(signal.aborted?'CANCELLED':'TIMEOUT'):'INVALID_RESPONSE';
    if (active.aborted) throw new AIError(signal.aborted?'CANCELLED':'TIMEOUT','AgentArts 调用取消或超时',504);
    throw new AIError('INVALID_RESPONSE','AgentArts 请求中断或结果无效');
  } finally {
    console.info('AGENTARTS_CALL', {...audit,status,elapsedMs:Date.now()-started});
  }
}

export async function completeWorkflow(action:'chat'|'teach',messages:NativeAiMessage[],maxOutputTokens:number,signal?:AbortSignal) {
  if (!messages.length || messages.length>100 || messages.reduce((n,m)=>n+m.content.length,0)>120000)
    throw new AIError('VALIDATION','请缩小本次对话范围',400);
  const output=await workflow(action,{messages,maxOutputTokens},signal??new AbortController().signal) as Record<string,unknown>;
  let content=output.content;
  if (action==='teach' && typeof content!=='string') {
    // The model can return the teaching object directly. The teaching state machine validates it before use.
    const structured=content??output;
    if (structured && typeof structured==='object' && 'reflection' in structured &&
        typeof structured.reflection==='string' && 'evidence' in structured && Array.isArray(structured.evidence)) {
      content=JSON.stringify(structured);
    }
  }
  if(typeof content!=='string'||!content.trim()||content.length>32000)throw new AIError('INVALID_RESPONSE','工作流未返回有效文本');
  return {content,usage:undefined};
}


// Keep application validators authoritative. Fill only the fixed three-region course
// sequence when the runtime omitted it, never overwrite an explicit prerequisite.
export function normalizeWorkflowOutput(action: Capability, value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  const data = value as Record<string, unknown>;
  if (action === 'planet' && Array.isArray(data.regions) && data.regions.length === 3 &&
      data.regions.every((region, i) => region?.id === 'r' + (i + 1))) {
    return {...data, regions: data.regions.map((region, i) => ({
      prerequisiteIds: i ? ['r' + i] : [], ...region
    }))};
  }
  if (action === 'visual' && 'identity' in data && 'details' in data) {
    const identity = data.identity;
    const details = data.details;
    return {...data,
      identity: identity && typeof identity === 'object' && 'name' in identity ? identity.name : identity,
      details: Array.isArray(details) && details.every(v => typeof v === 'string') ? details.join('；') : details
    };
  }
  return value;
}
