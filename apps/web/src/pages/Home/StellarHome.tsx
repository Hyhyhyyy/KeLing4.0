import {CreatingPlanets} from '../Planets/CreatingPlanets';
import { studyDurationLabel } from '../../services/learningProgress';
import JourneyCalendar from '../../components/JourneyCalendar';
import { openStory } from '../../services/story';
import { NavigationArrow } from '../../components/NavigationArrow';
import { ModuleTitle, SectionTitle } from '../../components/ModuleTitle';
import { appPath } from '../../services/appPath';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { checkinAPI } from '../../services/api';
import { assistantError } from '../../services/assistant';
import { StellarSprite } from '../../components/StellarArt';
import { CourseArtwork } from '../../components/CourseArtwork';
import { StellarScene } from '../../components/StellarScene';
import { useCoursePlanets } from '../../services/useCoursePlanets';
import './StellarHome.css';
export default function StellarHome() {
  const { user, courses, tasks, loadUser, isGuest } = useAppStore();
  const [checked, setChecked] = useState<boolean | null>(null); const [busy, setBusy] = useState(false); const [notice, setNotice] = useState('');
  const {byCourse,loading:artworkLoading}=useCoursePlanets();
  useEffect(() => { let alive = true; const refresh = () => void checkinAPI.getStatus().then(({ data }) => { if (alive) setChecked(data.hasCheckedInToday); }).catch(() => { if (alive) setChecked(null); }); refresh(); window.addEventListener('focus', refresh); return () => { alive = false; window.removeEventListener('focus', refresh); }; }, []);
  useEffect(()=>{const refresh=()=>void loadUser();window.addEventListener('keling:learning-changed',refresh);const timer=setInterval(()=>{if(document.visibilityState!=='hidden')refresh();},30000);return()=>{window.removeEventListener('keling:learning-changed',refresh);clearInterval(timer);};},[loadUser]);
  async function checkin() { if (busy) return; setBusy(true); try { const { data } = await checkinAPI.checkIn(); setChecked(true); setNotice(data.alreadyCheckedIn ? (isGuest ? '今日已签到' : '今日已签到') : '签到成功'); await loadUser(); } catch (e) { setNotice(assistantError(e)); } finally { setBusy(false); } }
  const pending = tasks.filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS');
  return <div className="stellar-home">
    <section className="stellar-hero"><div className="stellar-hero-copy"><ModuleTitle kind="home"><span className="greeting-line"><span>欢迎首页，</span><span className="greeting-name" title={user?.name || '探索者'}>{user?.name || '探索者'}</span></span><span className="greeting-subtitle">今天想从哪里继续？</span></ModuleTitle><Link className="stellar-cta" to={courses.length ? "/planets" : "/start"}>{courses.length ? "继续探索" : "选择探索主题"} <NavigationArrow direction="right"/></Link><div className="hero-destinations"><button className="btn" onClick={openStory}>启航故事</button><Link to="/planets">01 知识星球</Link><Link to="/planets">02 星球笔记</Link><Link to="/tasks">03 学习任务</Link></div></div><div className="stellar-hero-window"><StellarScene scene="station" eager/></div></section>
    {notice && <p role="status" className="stellar-status">{notice}</p>}
    <div className="stellar-metrics">{[[courses.length, isGuest ? '本次课程' : '已保存课程'], [pending.length, '待完成任务'], [Object.keys(byCourse).length, '星球笔记本'], [user?.totalStudyMinutes || 0, '累计学习分钟']].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
    <div className="home-checkin-trajectory"><CreatingPlanets/><section className="stellar-surface daily-supply"><img src={appPath("/stellar/mascot_celebrate.webp")} alt="" /><div><SectionTitle kind="home">今日签到</SectionTitle><p>连续签到 {user?.streakDays || 0} 天</p><p><strong>累计学习时长 {Math.floor((user?.totalStudyMinutes || 0)/60)} 小时 {(user?.totalStudyMinutes || 0)%60} 分钟</strong></p><button disabled={busy || checked === true || checked === null} onClick={() => void checkin()}>{checked === null ? '正在读取签到状态' : checked ? '今日已签到 ✓' : '记录今日签到'}</button></div></section><JourneyCalendar refreshKey={checked?1:0}/></div>
      <div className="stellar-dashboard-grid journey-mission-row"><section className="stellar-surface learning-mission"><div className="stellar-section-title"><SectionTitle kind="home">继续一项学习</SectionTitle><Link to="/tasks">全部任务 <NavigationArrow direction="right"/></Link></div><div className="mission-content"><StellarScene scene="homeMissions" decorative/><div>{pending.length ? pending.slice(0, 3).map(t => <Link className="stellar-task-row" to="/tasks" key={t.id}><span className="pixel-dot"/><div><strong>{t.title}</strong><small>{t.estimatedMinutes} 分钟</small></div><span><NavigationArrow direction="up-right"/></span></Link>) : <div className="stellar-empty"><strong>暂无待办</strong><Link to="/agent">创建计划 <NavigationArrow direction="right"/></Link></div>}</div></div></section>
    </div>
    <section className="stellar-surface home-teachback"><img src={appPath('/stellar/mascot_welcome.webp')} alt="星芽正等待你的讲解"/><div><span>学过之后，换你来讲</span><SectionTitle kind="ai">轮到你当老师</SectionTitle><p>先向星芽讲清一个概念，再换个情境检验自己的理解。</p></div><Link className="stellar-cta" to={Object.keys(byCourse).length?'/planets?stage=teach':'/start'}>教星芽 <NavigationArrow/></Link></section>
    <div className="stellar-section-title"><SectionTitle kind="home">你的知识星球</SectionTitle><Link to="/greenhouse">整理课程 <NavigationArrow direction="right"/></Link></div><div className={`stellar-course-grid ${courses.length === 1 ? "single-course-grid" : ""}`}>{courses.slice(0, 6).map(c => <Link to={`/greenhouse/${c.id}`} key={c.id} className="stellar-surface stellar-course"><CourseArtwork course={c} planet={byCourse[c.id]} loading={artworkLoading} size={80}/><div><h3>{c.name}</h3><p>{c.knowledgeNodeCount || 0} 个知识点 · {studyDurationLabel(c)}</p></div></Link>)}{courses.length > 0 && courses.length < 3 && <Link className="stellar-surface course-expedition" to="/start"><StellarScene scene="homeCourses" decorative/><div><strong>生成学习星球</strong><span>探索新的主题 <NavigationArrow direction="right"/></span></div></Link>}{!courses.length && <Link className="stellar-surface empty-planet" to="/start"><StellarScene scene="homeCourses" decorative/><div><h3>把见闻带回来</h3><span className="planet-subjects">{[0,1,2,3,4].map(index => <StellarSprite key={index} atlas="subjects" index={index} size={36}/>)}</span><strong>输入主题，生成学习星球 <NavigationArrow/></strong></div></Link>}</div>
    <section className="stellar-surface home-voyage"><img src={appPath("/stellar/expedition_voyage.webp")} width="1536" height="1024" loading="lazy" alt="像素星际探索练习航线"/><div className="home-voyage-copy"><SectionTitle kind="voyage">选择主题，开始学习</SectionTitle><Link className="stellar-cta" to="/voyage">进入远航 <NavigationArrow direction="right"/></Link><Link className="home-voyage-secondary" to="/base">基地 <NavigationArrow direction="right"/></Link></div></section>
    <div className="stellar-section-title"><SectionTitle kind="home">舱内工具</SectionTitle></div>
    <div className="stellar-module-grid">
      <Link className="stellar-surface" to="/agent"><StellarScene scene="portalPlanning" decorative/><div><h3>学习计划</h3><span>打开学习计划 <NavigationArrow direction="right"/></span></div></Link>
      <Link className="stellar-surface" to="/planets"><StellarScene scene="portalNotes" decorative/><div><h3>星球学习笔记</h3><span>打开{isGuest ? '本次' : '账号'}笔记 <NavigationArrow direction="right"/></span></div></Link>
      <Link className="stellar-surface" to="/visual-library"><StellarScene scene="portalAtlas" decorative/><div><h3>星际视觉图鉴</h3><span>探索像素宇宙 <NavigationArrow direction="right"/></span></div></Link>
    </div>
  </div>;
}
