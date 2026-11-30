import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { appPath } from '../services/appPath';
import { STORY_SCENES } from '../services/story';
import { NavigationArrow } from './NavigationArrow';
import { StoryText } from './StoryText';
import './StoryDialog.css';

const SEEN_KEY = 'keling-story-seen-v3';
export default function StoryDialog() {
  const location = useLocation(), navigate = useNavigate(), dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false), [scene, setScene] = useState(0), [count, setCount] = useState(0);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const current = STORY_SCENES[scene], finished = reduced || count >= current.world.length;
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
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.current?.showModal();
    } else if (!open && dialog.current?.open) {
      dialog.current.close();
      if (opener.current?.isConnected) opener.current.focus();
    }
  }, [open]);
  useEffect(() => {
    const reset = window.setTimeout(() => setCount(reduced ? current.world.length : 0), 0);
    if (!open || reduced) return () => clearTimeout(reset);
    const timer = window.setInterval(() => setCount(n => Math.min(n + 1, current.world.length)), 44);
    return () => { clearTimeout(reset); clearInterval(timer); };
  }, [scene, open, reduced, current.world]);
  function close() { setOpen(false); sessionStorage.setItem(SEEN_KEY, '1'); }
  function changeScene(next: number) { setCount(0); setScene(next); dialog.current?.scrollTo({ top: 0 }); }
  function proceed() {
    if (!finished) { setCount(current.world.length); return; }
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
  return <dialog ref={dialog} className="story-dialog" aria-labelledby="story-title" onKeyDown={cycleFocus}
    onCancel={event => { event.preventDefault(); close(); }} onClose={() => setOpen(false)}
    style={{ '--story-desktop': `url(${appPath('/stellar/story_cockpit.webp')})`, '--story-mobile': `url(${appPath('/stellar/story_cockpit_mobile.webp')})` } as CSSProperties}>
    <div className="story-console">
      <span className="story-coordinate">瀛寰 · 启航故事 · {String(scene + 1).padStart(2, '0')} / {String(STORY_SCENES.length).padStart(2, '0')}</span>
      <h1 id="story-title">{current.title}</h1>
      <section className="story-source" aria-label="典籍原句">
        <h2>典籍原句</h2>
        <blockquote><strong>{current.source}有道：“{current.quote}”</strong></blockquote>
        <a href={current.sourceUrl} target="_blank" rel="noreferrer">阅读典籍原文（新窗口）</a>
      </section>
      <section className="story-world" aria-label="故事设定">
        <h2>故事设定 <span>原创星际改编</span></h2>
        <p className="story-text" aria-hidden="true"><StoryText text={current.world.slice(0, reduced ? current.world.length : count)} highlights={current.worldHighlights}/><span className={`story-cursor ${finished ? 'is-finished' : ''}`}>▌</span></p>
        <p className="story-sr" aria-live="polite" aria-atomic="true">{current.world}</p>
      </section>
      <section className="story-function" aria-label="实际功能">
        <h2>实际功能 <span>在应用里可以做什么</span></h2>
        <p><StoryText text={current.function} highlights={current.functionHighlights}/></p>
      </section>
      <div className="story-controls">
        {scene > 0 && <button onClick={() => changeScene(scene - 1)}>上一页</button>}
        <button className="story-primary" onClick={proceed}>{!finished ? '显示全文' : scene === STORY_SCENES.length - 1 ? '开始探索' : '下一页'}<NavigationArrow/></button>
        <button onClick={close}>跳过介绍</button>
      </div>
      <button className="story-guide" onClick={() => { close(); navigate('/guide'); }}>查看使用指南<NavigationArrow/></button>
    </div>
  </dialog>;
}
