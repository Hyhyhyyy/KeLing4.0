import { LORE_CATALOG } from '@keling/shared';
import './LoreReferences.css';

/** Shows the original source beside an attributed name, separate from our adaptation. */
export function LoreReferences({ name }: { name?: string }) {
  const entries = name ? LORE_CATALOG.filter(item => name.includes(item.term)) : LORE_CATALOG;
  if (!entries.length) return null;
  return <details className="lore-references"><summary>{name ? '名字的典故' : '装扮与家园的典故'}</summary>
    {entries.map(item => <article key={item.term}>
      <h4>{item.term}</h4>
      <p className="lore-original"><strong>{item.source}有道：“{item.quote}”</strong></p>
      <a href={item.sourceUrl} target="_blank" rel="noreferrer">阅读典籍原文（新窗口）</a>
      <p><strong>原意：</strong>{item.meaning}</p>
      <p><strong>在瀛寰的改编：</strong>{item.adaptation}</p>
    </article>)}
  </details>;
}
