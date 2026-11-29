import type { TeachbackEvidence, TeachbackObservation, TeachbackSession } from '@keling/shared';
import { sourceUrl } from './practiceAnswers';

export function TeachingEvidence({items,session,onUseNotes}:{items:TeachbackEvidence[];session:TeachbackSession;onUseNotes:()=>void}) {
  if(!items.length)return null;
  return <details className="teaching-evidence" onToggle={event=>{if(event.currentTarget.open&&items.some(item=>item.kind!=='student'))onUseNotes();}}><summary>对照依据 · {items.length}</summary>{items.map((item,index)=>{const source=item.kind==='source'?session.source.sources.find(source=>source.id===item.id):undefined;const turn=item.kind==='student'?session.turns.find(turn=>turn.id===item.id):undefined;const attachment=item.kind==='attachment'?session.turns.flatMap(turn=>turn.attachments||[]).find(file=>file.spans.some(span=>span.id===item.id)):undefined;const span=attachment?.spans.find(span=>span.id===item.id);return <blockquote key={index}><span>{attachment?`${attachment.name}${span?.page!=null?' · 第 '+span.page+' 页':''}`:source?source.title:item.kind==='node'?'知识点内容':item.kind==='lesson'?'本课讲义':turn?`你的讲述 · 第 ${turn.round} 轮`:'你的讲述'}</span><p>{item.quote}</p>{source&&sourceUrl(source.url)&&<a href={sourceUrl(source.url)} target="_blank" rel="noopener noreferrer" onClick={onUseNotes}>查看原文</a>}</blockquote>;})}</details>;
}

export function TeachingObservations({title,items,session,onUseNotes,empty}:{title:string;items:TeachbackObservation[];session:TeachbackSession;onUseNotes:()=>void;empty:string}) {
  return <section className="teaching-observations"><h4>{title}</h4>{items.length?items.map((item,index)=><article key={index}><p>{item.text}</p><TeachingEvidence items={item.evidence} session={session} onUseNotes={onUseNotes}/></article>):<p className="teaching-fine">{empty}</p>}</section>;
}
