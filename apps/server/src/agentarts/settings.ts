export const capabilities = ['planet','question','similar','review','search','chat','teach','attachment','visual','references','artwork','embedding'] as const;
export type Capability = typeof capabilities[number];


export function enabled(action: Capability, env: NodeJS.ProcessEnv = process.env) {
  return env.AGENTARTS_CAPABILITIES?.split(',').some(item => item.trim() === action) ?? false;
}

export function workflowModel(action: Capability, env: NodeJS.ProcessEnv = process.env) {
  return env['AGENTARTS_' + action.toUpperCase() + '_MODEL_ID']?.trim() || 'agentarts-' + action;
}


export function configured(action: Capability,env: NodeJS.ProcessEnv = process.env){
  const prefix='AGENTARTS_'+action.toUpperCase();
  return !!env[prefix+'_KEY']?.trim() && /^https:\/\/[a-z0-9.-]+\.huaweicloud-agentarts\.com\/runtimes\/[a-zA-Z0-9_-]+\/invocations$/.test(env[prefix+'_URL']||'');
}
