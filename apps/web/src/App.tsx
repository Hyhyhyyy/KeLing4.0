import { TitleMascot } from './components/ModuleTitle';
import { ModuleExplanation } from './components/ModuleExplanation';
import { ExplorerAvatar } from './components/JourneyArt';
import StoryDialog from './components/StoryDialog';
import XuanCompanion from './components/XuanCompanion';
import { NavigationArrow } from './components/NavigationArrow';
import AppUpdateNotice from './components/AppUpdateNotice';
import React, { lazy, Suspense, useEffect } from 'react';
import { APP_BASE, appPath } from './services/appPath';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { clearModelAccess } from './services/modelAccess';
import './pages/Expedition/Expedition.css';

// 页面组件
const Login = lazy(() => import('./pages/Auth/Login'));
const Register = lazy(() => import('./pages/Auth/Register'));
const Home = lazy(() => import('./pages/Home/StellarHome'));
const ExpeditionHome = lazy(() => import('./pages/Expedition/ExpeditionPages').then(module => ({ default: module.ExpeditionHome })));
const ExpeditionChapter = lazy(() => import('./pages/Expedition/ExpeditionPages').then(module => ({ default: module.ExpeditionChapter })));

const ExpeditionMine = lazy(() => import('./pages/Expedition/ExpeditionPages').then(module => ({ default: module.ExpeditionMine })));
const ExpeditionEvidence = lazy(() => import('./pages/Expedition/ExpeditionPages').then(module => ({ default: module.ExpeditionEvidence })));
const ExpeditionSync = lazy(() => import('./pages/Expedition/ExpeditionPages').then(module => ({ default: module.ExpeditionSync })));
const ExpeditionRun = lazy(() => import('./pages/Expedition/ExpeditionRun'));
function LegacyAssistantEntry(){const navigate=useNavigate();useEffect(()=>{navigate('/workspace',{replace:true});setTimeout(()=>window.dispatchEvent(new Event('yinghuan-open-companion')),0);},[navigate]);return null;}
const Greenhouse = lazy(() => import('./pages/Greenhouse/Greenhouse'));
const CourseDetail = lazy(() => import('./pages/Greenhouse/CourseDetail'));
const Tasks = lazy(() => import('./pages/Tasks/Tasks'));
const Profile = lazy(() => import('./pages/Profile/JourneyStudio'));
const JourneyHome = lazy(() => import('./pages/Profile/JourneyStudio').then(m=>({default:()=> <m.default mode="home"/>})));
const JourneyAchievements = lazy(() => import('./pages/Profile/JourneyStudio').then(m=>({default:()=> <m.default mode="achievements"/>})));
const Notes = lazy(() => import('./pages/Planets/Planets').then(module=>({default:module.PlanetHub})));

const Settings = lazy(() => import('./pages/Settings/StellarSettings'));
const StudyReport = lazy(() => import('./pages/StudyReport/StudyReport'));
const KnowledgeGraph = lazy(() => import('./pages/KnowledgeGraph/KnowledgeGraph'));
const VisualLibrary = lazy(() => import('./pages/VisualLibrary/VisualLibrary'));
const Agent = lazy(() => import('./pages/Agent/Agent'));
const Explore = lazy(() => import('./pages/Explore/Explore'));
const Guide = lazy(() => import('./pages/Guide/Guide'));
const PlanetStart = lazy(() => import('./pages/Planets/Planets').then(module => ({ default: module.PlanetStart })));
const PlanetHub = lazy(() => import('./pages/Planets/Planets').then(module => ({ default: module.PlanetHub })));
const PlanetExplore = lazy(() => import('./pages/Planets/Planets').then(module => ({ default: module.PlanetExplore })));

// 图标资源
import crystalsIcon from './assets/icons/crystals.jpg';

// 样式
import './styles/globals.css';
import './styles/stellar.css';
import './styles/typography.css';
import { StellarSprite } from './components/StellarArt';


class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="loading-screen" role="alert">
      <h1>页面暂时未能打开</h1>

      {useAppStore.getState().isGuest && <p>刷新将清空游客数据。</p>}
      <button className="btn btn-primary" onClick={() => window.location.reload()}>刷新重试</button>
    </div>;
    return this.props.children;
  }
}

// 受保护的路由
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {isAuthenticated,isGuest,isLoading,authError,loadUser,logout,startGuest}=useAppStore();
  const [checked,setChecked]=React.useState(false);
  useEffect(()=>{
    let active=true;
    const connect = (allowGuestStart = false) => {
      const state = useAppStore.getState();
      if (!state.token && !state.isGuest) return allowGuestStart ? startGuest() : Promise.resolve();
      return loadUser();
    };
    const refresh = () => { if (document.visibilityState === 'visible') void connect(); };
    window.addEventListener('focus', refresh);
    void connect(true).finally(()=>{if(active)setChecked(true);});
    return ()=>{active=false;window.removeEventListener('focus',refresh);};
  },[loadUser,startGuest]);
  if(authError)return <div className="loading-screen" role="alert"><p>{authError}</p><button className="btn btn-primary" onClick={()=>void loadUser()}>重试连接</button><button className="btn" onClick={logout}>退出登录</button><Link className="btn btn-secondary" to="/trial">游客试用 <NavigationArrow direction="right"/></Link></div>;
  if(!checked||(isLoading&&!isAuthenticated))return <div className="loading-screen" role="status"><div className="loading-spinner"/><p>正在连接账号…</p><Link className="btn btn-secondary" to="/trial">游客试用 <NavigationArrow direction="right"/></Link></div>;
  if(!isAuthenticated&&!isGuest)return <Navigate to="/login" replace/>;
  return <>{children}</>;
};

// 顶部导航栏
const TopNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isGuest } = useAppStore();

  const navItems = [
    { path: '/', icon: 0, label: '首页' },
    { path: '/voyage', icon: 2, label: '远航' },
    { path: '/greenhouse', icon: 4, label: '星图' },
    { path: '/base', icon: 5, label: '基地' },
    { path: '/me', icon: 7, label: '我的' },
  ];
  const activeGroup = location.pathname === '/base' || location.pathname.startsWith('/visual-library') ? '/base'
    : ['/greenhouse', '/knowledge-graph', '/notes'].some(path => location.pathname.startsWith(path)) ? '/greenhouse'
    : ['/me', '/profile', '/settings', '/study-report', '/achievements', '/voyage/evidence', '/voyage/sync'].some(path => location.pathname.startsWith(path)) ? '/me'
    : ['/voyage', '/planets', '/start', '/tasks', '/agent'].some(path => location.pathname.startsWith(path)) ? '/voyage' : '/';
  const isActive = (path: string) => activeGroup === path;

  return (
    <header className="top-nav">
      <button className="nav-brand" aria-label="返回首页首页" onClick={() => navigate('/')}>
        <img src={appPath("/stellar/title_logo.webp")} alt="课灵 KELING" className="stellar-brand-logo" />
      </button>

      <nav className="nav-links" aria-label="主导航">
        {navItems.map((item) => (
          <button
            key={item.path}
            className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
            aria-current={isActive(item.path) ? 'page' : undefined}
            onClick={() => navigate(item.path)}
          >
            {item.path === '/voyage' ? <TitleMascot kind="voyage" size={26}/> : <StellarSprite atlas="modules" index={item.icon} size={26} />}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="nav-user">
        {!isGuest && <Link className="nav-trial-link" to="/trial">游客试用</Link>}
        <div className="exp-nav-tools"><Link to="/settings">配置 AI</Link><Link to="/voyage/sync">同步</Link></div>
        <div className="user-stats">
          <span className="stat">Lv. {user?.level || 1}</span>
          <span className="stat crystals">
            <img src={crystalsIcon} alt="结晶" className="stat-icon-img" />
            {user?.crystals || 0}
          </span>
        </div>
        <div className="user-actions">
          <button aria-label="设置" className="nav-settings-btn" onClick={() => navigate('/settings')}>
            <StellarSprite atlas="modules" index={7} size={26} />
          </button>
          <button className="user-avatar" aria-label="个人资料" onClick={() => navigate('/profile')}>
            <ExplorerAvatar url={user?.avatarUrl} size={42}/>
          </button>
        </div>
      </div>
    </header>
  );
};

// 主布局
const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isGuest, offlineAccount, dataErrors, loadCourses, loadTasks, loadNotes, loadUser } = useAppStore();
  const [retrying, setRetrying] = React.useState(false);
  const retryData = async () => {
    if (retrying) return; setRetrying(true);
    try { await Promise.all([...(dataErrors.courses ? [loadCourses()] : []), ...(dataErrors.tasks ? [loadTasks()] : []), ...(dataErrors.notes ? [loadNotes()] : []), ...(dataErrors.profile ? [loadUser()] : [])]); } finally { setRetrying(false); }
  };
  return (
    <div className="app-layout" data-guest={isGuest || undefined}>
      <TopNav />
      <main className="main-content">
        {offlineAccount && <aside className="exp-offline-banner" role="status">离线 · 待同步<Link to="/voyage/sync">查看草稿</Link></aside>}
        {Object.values(dataErrors).some(Boolean) && <aside className="exp-offline-banner" role="alert"><span>{Object.values(dataErrors).filter(Boolean).join('；')}</span><button disabled={retrying} onClick={() => void retryData()}>{retrying ? '正在读取…' : '重新读取'}</button></aside>}
        <ModuleExplanation/>
        {children}
      </main>
      {isGuest && <span className="guest-workspace-badge" aria-label="游客模式">游客模式</span>}
    </div>
  );
};

// First-time visitors can choose the public trial before any account request.
function HomeEntry() {
  const { token, isGuest } = useAppStore();
  if (!token && !isGuest) return <Explore />;
  return <ProtectedRoute><MainLayout><Home /></MainLayout></ProtectedRoute>;
}

function GuestEntry() {
  const startGuest = useAppStore(state => state.startGuest);
  const navigate = useNavigate();
  const [error, setError] = React.useState('');
  useEffect(() => {
    let alive = true;
    void startGuest().then(() => { if (alive) navigate('/start', { replace: true }); })
      .catch(() => { if (alive) setError('试用空间未能打开，请刷新后重试。'); });
    return () => { alive = false; };
  }, [startGuest, navigate]);
  return <div className="loading-screen" role="status">{error || '正在进入…'}</div>;
}

function App() {
  useEffect(() => {
    const unsubscribe = useAppStore.subscribe((state, previous) => {
      if (state.user?.id !== previous.user?.id || state.isGuest !== previous.isGuest) {
        clearModelAccess();
      }
    });
    // Do not let the browser's back/forward cache revive a visitor workspace.
    const discard = () => { if (useAppStore.getState().isGuest) useAppStore.getState().endGuest(); };
    window.addEventListener('pagehide', discard);
    return () => { unsubscribe(); window.removeEventListener('pagehide', discard); };
  }, []);
  return (
    <AppErrorBoundary>
      <AppUpdateNotice/>
      <Router basename={APP_BASE || '/'}>
        <Suspense fallback={<div className="loading-screen" role="status">正在加载页面…</div>}>
        <Routes>
          <Route path="/workspace" element={<ProtectedRoute><MainLayout><Home/></MainLayout></ProtectedRoute>}/>
          <Route path="/start" element={<ProtectedRoute><MainLayout><PlanetStart/></MainLayout></ProtectedRoute>}/>
          <Route path="/planets" element={<ProtectedRoute><MainLayout><PlanetHub/></MainLayout></ProtectedRoute>}/>
          <Route path="/planets/:id" element={<ProtectedRoute><MainLayout><PlanetExplore/></MainLayout></ProtectedRoute>}/>
          <Route path="/voyage" element={<ProtectedRoute><MainLayout><PlanetHub/></MainLayout></ProtectedRoute>}/>
          <Route path="/voyage/sample" element={<ProtectedRoute><MainLayout><ExpeditionHome/></MainLayout></ProtectedRoute>}/>
          <Route path="/greenhouse/:id/chapter" element={<ProtectedRoute><MainLayout><ExpeditionChapter/></MainLayout></ProtectedRoute>}/>
          <Route path="/voyage/runs/:id" element={<ProtectedRoute><MainLayout><ExpeditionRun/></MainLayout></ProtectedRoute>}/>
          <Route path="/voyage/evidence" element={<ProtectedRoute><MainLayout><ExpeditionEvidence/></MainLayout></ProtectedRoute>}/>
          <Route path="/voyage/sync" element={<ProtectedRoute><MainLayout><ExpeditionSync/></MainLayout></ProtectedRoute>}/>
          <Route path="/base" element={<ProtectedRoute><MainLayout><JourneyHome/></MainLayout></ProtectedRoute>}/>
          <Route path="/me" element={<ProtectedRoute><MainLayout><ExpeditionMine/></MainLayout></ProtectedRoute>}/>
          <Route path="/trial" element={<GuestEntry/>}/>
          <Route path="/explore" element={<Explore/>}/>
          <Route path="/guide" element={<Guide/>}/>
          <Route path="/explore/art" element={<VisualLibrary publicView/>}/>
          <Route path="/visual-library" element={<ProtectedRoute><MainLayout><VisualLibrary /></MainLayout></ProtectedRoute>} />
          <Route path="/agent" element={<ProtectedRoute><MainLayout><Agent /></MainLayout></ProtectedRoute>} />
          {/* 认证页面 */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* 主应用页面 */}
          <Route
            path="/"
            element={<HomeEntry />}
          />
          <Route
            path="/ai"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <LegacyAssistantEntry />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/greenhouse"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Greenhouse />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/greenhouse/:id"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <CourseDetail />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Tasks />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/notes"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Notes />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/achievements"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <JourneyAchievements />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Profile />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Settings />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/study-report"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <StudyReport />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/knowledge-graph/:courseId"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <KnowledgeGraph />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* 默认重定向 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      <StoryDialog/>
      <XuanCompanion/>
      </Router>
    </AppErrorBoundary>
  );
}

export default App;
