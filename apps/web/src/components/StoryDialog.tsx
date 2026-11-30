import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { appPath } from '../services/appPath';
import { STORY_SCENES, STORY_VERSION } from '../services/story';
import { NavigationArrow } from './NavigationArrow';
import { StoryText } from './StoryText';
import './StoryDialog.css';

const SEEN_KEY = `keling-story-seen-v${STORY_VERSION}`;
export default function StoryDialog() {
  const location = useLocation(), navigate = useNavigate(), dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false), [scene, setScene] = useState(0), [count, setCount] = useState(0);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const current = STORY_SCENES[scene], finished = reduced || count >= current.paragraph.length;
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    const show = () => { setScene(0); setCount(0); setOpen(true); };
    window.addEventListener('keling-open-story', show);
    return () => window.removeEventListener('keling-open-story', show);
  }, []);
  useEffect(() => {
    if (['/', '/explore', '/login', '/start', '/workspace'].includes(location.pathname) && !sessionStorage.getItem(SEEN_KEY)) {
      const timer = setTimeout(() => { setOpen(true); sessionStorage.setItem(SEEN_KEY, '1'); }, 0);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);
  useEffect(() => {
    if (open && !dialog.current?.open) {
      window.dispatchEvent(new Event('keling-story-open'));
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.current?.showModal();
    } else if (!open && dialog.current?.open) {
      dialog.current.close();
      if (opener.current?.isConnected) opener.current.focus();
    }
  }, [open]);
  useEffect(() => {
    const reset = window.setTimeout(() => setCount(reduced ? current.paragraph.length : 0), 0);
    if (!open || reduced) return () => clearTimeout(reset);
    const timer = window.setInterval(() => setCount(n => Math.min(n + 1, current.paragraph.length)), 44);
    return () => { clearTimeout(reset); clearInterval(timer); };
  }, [scene, open, reduced, current.paragraph]);
  function close() { setOpen(false); sessionStorage.setItem(SEEN_KEY, '1'); window.dispatchEvent(new Event('keling-story-closed')); }
  function changeScene(next: number) { setCount(0); setScene(next); dialog.current?.scrollTo({ top: 0 }); }
  function proceed() {
    if (!finished) { setCount(current.paragraph.length); return; }
    if (scene < STORY_SCENES.length - 1) changeScene(scene + 1);
    else { close(); navigate('/start'); }
  }
  function cycleFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;
    const controls = dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
    if (!controls?.length) return;
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  return <dialog ref={dialog} className="story-dialog" aria-label={`启航故事，第 ${scene + 1} 幕，共 ${STORY_SCENES.length} 幕`} onKeyDown={cycleFocus}
    onCancel={event => { event.preventDefault(); close(); }} onClose={() => setOpen(false)}
    style={{ '--story-desktop': `url(${appPath('/stellar/story_cockpit.webp')})`, '--story-mobile': `url(${appPath('/stellar/story_cockpit_mobile.webp')})` } as CSSProperties}>
    <div className="story-console">
      <p className="story-text" aria-hidden="true"><StoryText text={current.paragraph.slice(0, reduced ? current.paragraph.length : count)} highlights={current.paragraphHighlights}/><span className={`story-cursor ${finished ? 'is-finished' : ''}`}>▌</span></p>
      <p className="story-sr" aria-live="polite" aria-atomic="true">{current.paragraph}</p>
      <div className="story-controls">
        {scene > 0 && <button onClick={() => changeScene(scene - 1)}>上一页</button>}
        <button className="story-primary" onClick={proceed}>{!finished ? '显示全文' : scene === STORY_SCENES.length - 1 ? '开始探索' : '下一页'}<NavigationArrow/></button>
        <button onClick={close}>跳过介绍</button>
      </div>
    </div>
  </dialog>;
}
