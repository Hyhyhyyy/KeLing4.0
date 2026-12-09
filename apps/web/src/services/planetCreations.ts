import {planetRequest,planetAPI,type PlanetInput,type PlanetGeneration} from './planets';
import {getGuestSessionId,subscribeGuestSession} from './guestSession';
import type {PlanetRecord,PlanetWorkProgress} from '@keling/shared';
export type Creation={id:string;clientRequestId?:string;subject:string;input?:PlanetInput;status:string;createdAt:string;updatedAt:string;progress?:PlanetWorkProgress;planet?:PlanetRecord;draft?:PlanetGeneration['draft'];draftToken?:string;jobToken?:string;error?:string|{message:string}};
const scope=()=>getGuestSessionId()||localStorage.getItem('token')||'none';
const local=new Map<string,Map<string,Creation>>();
const requests=new Map<string,{input:PlanetInput;requestId:string;jobToken?:string}>();
const emit=()=>window.dispatchEvent(new Event('keling:creations-changed'));
subscribeGuestSession(()=>{local.clear();requests.clear();emit();});
function bucket(){const key=scope();if(!local.has(key))local.set(key,new Map());return local.get(key)!;}
export async function startCreation(input:PlanetInput,requestId:string){
 const identity=scope(),store=bucket(),temporary='request:'+requestId,at=new Date().toISOString();const previous=requests.get(identity+temporary);const jobToken=getGuestSessionId()?(previous?.jobToken||Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')):undefined;
 store.set(temporary,{id:temporary,subject:input.subject,status:'SUBMITTING',createdAt:at,updatedAt:at});requests.set(identity+temporary,{input,requestId,jobToken});emit();
 try{const result=await planetRequest<Creation>('/creations',{...input,clientRequestId:requestId},undefined,jobToken?{'X-Planet-Job-Token':jobToken}:{});if(identity!==scope())return;store.delete(temporary);store.set(result.id,{...result,jobToken:result.jobToken||jobToken});requests.set(identity+result.id,{input,requestId,jobToken});requests.delete(identity+temporary);emit();return result;}
 catch(e){store.set(temporary,{...store.get(temporary)!,status:'UNCONFIRMED',error:e instanceof Error?e.message:'提交未确认，请重试'});emit();throw e;}
}
export async function retryCreation(id:string){const request=requests.get(scope()+id);if(id.startsWith('request:')){if(request)return startCreation(request.input,request.requestId);return;}const identity=scope();const result=await planetRequest<Creation>('/creations/'+encodeURIComponent(id)+'/retry',{clientRequestId:crypto.randomUUID(),...(request?.input.credentials?{credentials:request.input.credentials}:{})});if(identity!==scope())return;bucket().set(id,result);emit();return result;}
export function canRetryCreation(id:string){return !getGuestSessionId()||requests.has(scope()+id);}
export async function listCreations(){
 const identity=scope(),store=bucket();
 if(!getGuestSessionId()){const result=await planetRequest<{creations:Creation[]}>('/creations');if(identity!==scope())return [];for(const item of result.creations){if(item.clientRequestId){store.delete('request:'+item.clientRequestId);requests.delete(identity+'request:'+item.clientRequestId);}store.set(item.id,item);}}
 else for(const item of [...store.values()])if(item.jobToken&&item.status==='RUNNING'){const result=await planetRequest<Creation>('/creations/'+encodeURIComponent(item.id),undefined,undefined,{'X-Planet-Job-Token':item.jobToken});if(identity!==scope())return [];store.set(item.id,{...result,jobToken:item.jobToken});}
 for(const item of store.values())if(item.status==='SUCCEEDED'&&!item.planet&&item.draft&&item.draftToken&&getGuestSessionId())item.planet=await planetAPI.confirm({draft:item.draft,draftToken:item.draftToken},'creation-'+item.id);
 return [...store.values()];
}
