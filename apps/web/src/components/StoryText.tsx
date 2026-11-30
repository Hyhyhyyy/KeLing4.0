import './StoryText.css';
/** Treat every phrase as text: no HTML interpretation or regular-expression interpolation. */
export function StoryText({ text, highlights }: { text: string; highlights: readonly string[] }) {
  const phrases = [...new Set(highlights.filter(Boolean))].sort((a, b) => b.length - a.length);
  const parts: { text: string; strong: boolean }[] = [];
  let offset = 0;
  while (offset < text.length) {
    let start = text.length, match = '';
    for (const phrase of phrases) {
      const index = text.indexOf(phrase, offset);
      if (index !== -1 && index < start) { start = index; match = phrase; }
    }
    if (start > offset) parts.push({ text: text.slice(offset, start), strong: false });
    if (!match) break;
    parts.push({ text: match, strong: true });
    offset = start + match.length;
  }
  return <>{parts.map((part, index) => part.strong ? <strong className="story-emphasis" key={index}>{part.text}</strong> : part.text)}</>;
}
