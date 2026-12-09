import { NavigationArrow } from '../../components/NavigationArrow';
import { ModuleTitle, SectionTitle } from '../../components/ModuleTitle';
import { ANDROID_DOWNLOAD_URL } from '../../services/appPath';
import { StellarSceneBanner } from '../../components/StellarScene';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAppStore } from '../../store/useAppStore';
import ModelAccessPanel from '../../components/ModelAccessPanel';
import './StellarSettings.css';
export default function StellarSettings() {
  const { logout, user, isGuest } = useAppStore(); const navigate = useNavigate();
  const [version, setVersion] = useState(''); const [checking, setChecking] = useState(false);
  async function check() { setChecking(true); try { const { data } = await api.get('/app/version', { params: { versionCode: 48, versionName: '4.10.0-planet-notes-rc1' } }); setVersion(data.needUpdate ? `Android 新版本：${data.latestVersion.versionName}` : `已发布 Android：${data.latestVersion.versionName}`); } catch { setVersion('查询失败，请重试。'); } finally { setChecking(false); } }
  return <div className="stellar-settings"><header><div><ModuleTitle kind="settings">设置</ModuleTitle></div></header>
    <StellarSceneBanner scene="settings" title="空间设置" compact/>
    <ModelAccessPanel variant="configuration" title="API Key 与模型配置" scopeKey={`account:${user?.id || 'signed-out'}`}></ModelAccessPanel>
    <section><SectionTitle kind="settings">常用入口</SectionTitle><Link to="/guide">使用指南 <NavigationArrow/></Link><Link to="/profile">个人资料与头像 <NavigationArrow direction="right"/></Link><Link to="/visual-library">星际视觉图鉴 <NavigationArrow direction="right"/></Link><Link to="/achievements">成就 <NavigationArrow direction="right"/></Link><button onClick={() => { logout(); navigate(isGuest ? '/explore' : '/login'); }}>{isGuest ? '退出试用并清空' : '退出账号'}</button></section>
    <section><SectionTitle kind="settings">课灵 Web · 4.10.0-planet-notes-rc1</SectionTitle><button disabled={checking} onClick={() => void check()}>{checking ? '正在查询…' : '查看 Android 版本'}</button>{version && <p role="status">{version}</p>}<p>Android 新版 4.10 暂未提供在线下载；下方仍为旧版 4.9，已安装新版请勿降级。</p><a href={ANDROID_DOWNLOAD_URL}>下载旧版 Android 4.9 <NavigationArrow direction="right"/></a><a href="https://github.com/Hyhyhyyy/KeLing4.0/releases" target="_blank" rel="noreferrer">GitHub 下载页 <NavigationArrow direction="right"/></a><a href="https://github.com/Hyhyhyyy/KeLing4.0/issues" target="_blank" rel="noreferrer">问题反馈 <NavigationArrow direction="right"/></a></section>
  </div>;
}
