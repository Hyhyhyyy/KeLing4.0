import type {ContextRef} from './assistant';
export type CompanionContext={source:ContextRef;prompt:string;label:string};
const entries=new Map<symbol,CompanionContext>();let snapshot:CompanionContext[]=[];const listeners=new Set<()=>void>();
function publish(){snapshot=[...entries.values()];listeners.forEach(fn=>fn());}
export function registerCompanionContext(value:CompanionContext){const key=Symbol();entries.set(key,value);publish();return()=>{entries.delete(key);publish();};}
export const companionContexts={subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};},snapshot:()=>snapshot};
