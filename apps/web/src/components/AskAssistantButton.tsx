import {useEffect} from 'react';
import type {ReactNode} from 'react';
import type {ContextRef} from '../services/assistant';
import {registerCompanionContext} from '../services/companionContext';
interface Props{source:ContextRef;prompt:string;children?:ReactNode;className?:string;disabled?:boolean;describedBy?:string;label?:string}
export default function AskAssistantButton({source,prompt,disabled,label}:Props){
 const {kind,id}=source;
 useEffect(()=>{if(disabled||!id)return;return registerCompanionContext({source:{kind,id},prompt,label:label||'带着当前资料提问'});},[kind,id,prompt,disabled,label]);
 return null;
}
