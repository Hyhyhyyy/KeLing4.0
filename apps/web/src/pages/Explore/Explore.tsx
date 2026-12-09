import { openStory } from '../../services/story';
import { NavigationArrow } from '../../components/NavigationArrow';
import { ModuleTitle, SectionTitle } from '../../components/ModuleTitle';
import { appPath, ANDROID_DOWNLOAD_URL } from '../../services/appPath';
import { Link } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { StellarScene, type StellarSceneName } from '../../components/StellarScene';
import './Explore.css';

export const publicPreview = import.meta.env.VITE_PUBLIC_PREVIEW === 'true';
const features = [
  { scene: 'introAi' as StellarSceneName, title: '带着问题，去看更远的世界', text: '提问、核对资料，把自己的理解保存为笔记。' },
  { scene: 'introSync' as StellarSceneName, title: '换个屏幕，接着学', text: '课程、任务与笔记跨端同步。' },
  { scene: 'introPlan' as StellarSceneName, title: '把感兴趣的主题，展开成星球', text: '输入主题，查看检索资料、知识图谱与练习，确认后开始探索。' },
];

export default function Explore() {
  const token = useAppStore(state => state.token);
  const isGuest = useAppStore(state => state.isGuest);
  const hasWorkspace = Boolean(token) || isGuest;
  const entry = hasWorkspace ? '/workspace' : '/start';
  const entryLabel = hasWorkspace ? '返回学习空间' : '开始探索';
  return <div className="explore-page">
    <a href="#explore-content" className="explore-skip">跳到主要内容</a>
    <header className="explore-nav">
      <Link to="/explore" aria-label="课灵介绍"><img src={appPath("/stellar/title_logo.webp")} alt="课灵 KELING"/></Link>
      <nav aria-label="项目介绍导航"><a className="explore-secondary-nav" href="#capabilities">学习空间</a><Link className="explore-secondary-nav" to="/explore/art">视觉图鉴</Link><Link className="explore-guide-nav" to="/guide">使用指南</Link><Link className="explore-action" to={entry}>{entryLabel}</Link>{!publicPreview && <Link to="/login">账号登录</Link>}</nav>
    </header>
    <main id="explore-content">
      <section className="explore-hero">
        <div><ModuleTitle kind="home">让每一次理解，<br/>点亮一颗星。</ModuleTitle><p>选择一个感兴趣的主题，与星芽查阅资料、练习讲解，把新的理解写进笔记。</p>
          <div className="explore-actions"><button className="btn" onClick={openStory}>启航故事</button><Link className="explore-action" to={entry}>{entryLabel} <NavigationArrow direction="up-right"/></Link><Link className="explore-guide" to="/guide">使用指南 <NavigationArrow/></Link></div>
          {!token && <p className="explore-trial-note">游客数据在刷新或退出后清空。</p>}
        </div><figure><StellarScene scene="arrival" eager/><figcaption><span>01 · 轨道观测站</span><span>观察 · 追问 · 留记</span></figcaption></figure>
      </section>

      <section id="capabilities" className="explore-capabilities"><SectionTitle kind="home">从一个问题开始，留下自己的理解</SectionTitle><div className="explore-grid">{features.map(item => <article key={item.title}><StellarScene scene={item.scene} decorative/><div><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div></section>
      <section className="explore-companion"><StellarScene scene="companion"/><div><SectionTitle kind="home">星芽，你的 AI 学习伙伴</SectionTitle><Link to="/explore/art">查看图鉴 <NavigationArrow direction="right"/></Link></div></section>
      <section className="explore-devices"><div><SectionTitle kind="home">同一片星空，适合不同的屏幕</SectionTitle></div><article><StellarScene scene="webWorkspace" decorative/><h3>网页 · 展开思路</h3><p>整理资料与笔记</p></article><article><StellarScene scene="mobileRover" decorative/><h3>手机端 · 随身专注</h3><p>随时记录与专注</p></article></section>
    </main>
    <footer className="explore-footer"><span>课灵 · 让知识在你的星球上生长</span><span>Android 4.10 暂未提供在线下载，已安装新版请勿降级。</span><a href={ANDROID_DOWNLOAD_URL}>下载旧版 Android 4.9 <NavigationArrow direction="right"/></a><Link to="/explore/art">视觉图鉴 <NavigationArrow direction="right"/></Link></footer>
  </div>;
}
