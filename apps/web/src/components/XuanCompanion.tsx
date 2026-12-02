import {lazy,Suspense,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {appPath} from '../services/appPath';
import {NavigationArrow} from './NavigationArrow';
import {useAppStore} from '../store/useAppStore';
import './XuanCompanion.css';
import {companionContexts} from '../services/companionContext';
import {getGuestSessionId,subscribeGuestSession} from '../services/guestSession';
import {STORY_VERSION} from '../services/story';
import {beginAssistantLaunch} from '../services/assistantLaunch';
const Assistant=lazy(()=>import('../pages/AI/StellarAssistant'));
const Runner=lazy(()=>import('./XuanRunner'));
const GUIDE_KEY='yinghuan-companion-guide-v1';
export default function XuanCompanion(){
 const account=useAppStore(s=>s.user?.id||'signed-out');
 const guest=useSyncExternalStore(subscribeGuestSession,getGuestSessionId);
 const identity=guest?`guest:${guest}`:account;
 const [request,setRequest]=useState<{id:string;identity:string;panel:'chat'|'runner'}>();
 const [opening,setOpening]=useState(false),[openError,setOpenError]=useState('');
 async function prepare(next:'chat'|'runner'){
  if(opening)return;setOpening(true);setOpenError('');
  try{const state=useAppStore.getState();if(!state.user&&!getGuestSessionId()){
   if(state.token||localStorage.getItem('token'))await state.loadUser();else await state.startGuest();
  }
  const current=useAppStore.getState(),guestId=getGuestSessionId();
  if(!current.user&&!guestId)throw new Error('学习空间暂时未能打开，请重新登录或再试一次。');
  setRequest({id:crypto.randomUUID(),identity:guestId?`guest:${guestId}`:current.user!.id,panel:next});
  }catch{setOpenError('学习空间暂时未能打开，请重新登录或再试一次。');}finally{setOpening(false);}
 }
 return <Companion key={identity} identity={identity} account={account} request={request?.identity===identity?request:undefined} prepare={prepare} opening={opening} openError={openError}/>;
}
function Companion({identity,account,request,prepare,opening,openError}:{identity:string;account:string;request?:{id:string;panel:'chat'|'runner'};prepare:(panel:'chat'|'runner')=>Promise<void>;opening:boolean;openError:string}){
 const contexts=useSyncExternalStore(companionContexts.subscribe,companionContexts.snapshot);
 const [entry,setEntry]=useState<string>();
 if(!contexts.length&&entry)setEntry(undefined);
 const alreadyIntroduced=()=>Boolean(localStorage.getItem('yinghuan-companion-unlocked-v1')||sessionStorage.getItem(`keling-story-seen-v${STORY_VERSION}`));
 const [visible,setVisible]=useState(alreadyIntroduced);
 const [menu,setMenu]=useState(false),[panel,setPanel]=useState<'chat'|'runner'|null>(null),[chatLoaded,setChatLoaded]=useState(false),[gameLoaded,setGameLoaded]=useState(false),[guide,setGuide]=useState(()=>alreadyIntroduced()&&!localStorage.getItem(GUIDE_KEY));
 const dialog=useRef<HTMLDialogElement>(null),orb=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const show=()=>{setVisible(true);localStorage.setItem('yinghuan-companion-unlocked-v1','1');if(!localStorage.getItem(GUIDE_KEY))setGuide(true);};const hide=()=>{setVisible(false);setPanel(null);};window.addEventListener('keling-story-closed',show);window.addEventListener('keling-story-open',hide);return()=>{window.removeEventListener('keling-story-closed',show);window.removeEventListener('keling-story-open',hide);};},[]);
 useEffect(()=>{if(panel&&!dialog.current?.open)dialog.current?.showModal();else if(!panel&&dialog.current?.open){dialog.current.close();orb.current?.focus();}},[panel]);
 useEffect(()=>{const show=()=>{setVisible(true);if(!useAppStore.getState().user&&!getGuestSessionId()){void prepare('chat');return;}setChatLoaded(true);setPanel('chat');};window.addEventListener('yinghuan-open-companion',show);return()=>window.removeEventListener('yinghuan-open-companion',show);},[prepare]);
 useEffect(()=>{if(!request)return;const timer=setTimeout(()=>{setPanel(request.panel);setMenu(false);setVisible(true);if(request.panel==='chat')setChatLoaded(true);else setGameLoaded(true);},0);return()=>clearTimeout(timer);},[request]);
 function dismissGuide(){setGuide(false);localStorage.setItem(GUIDE_KEY,'1');}
 function open(next:'chat'|'runner'){if(!useAppStore.getState().user&&!getGuestSessionId()){dismissGuide();void prepare(next);return;}dismissGuide();setMenu(false);setPanel(next);if(next==='chat')setChatLoaded(true);else setGameLoaded(true);}
 return <><aside hidden={!visible} className="xuan-companion" aria-label="星芽的随行入口">{guide&&<div className="xuan-guide" role="status"><p>星芽在这里。随时问我，也可在等待时玩一局跑酷。</p><NavigationArrow direction="down"/><button onClick={dismissGuide}>知道了</button></div>}{menu&&<nav className="xuan-menu" aria-label="星芽的功能"><button disabled={opening} onClick={()=>open('chat')}>问星芽</button><button disabled={opening} onClick={()=>open('runner')}>星际跑酷</button>{opening&&<p role="status">正在进入试用…</p>}{openError&&<p role="alert">{openError}</p>}{contexts.map((c,i)=><button key={i} onClick={()=>{setEntry(beginAssistantLaunch(account,c.source,c.prompt));open('chat');}}>{c.label}</button>)}</nav>}<button ref={orb} className="xuan-orb" aria-label="打开星芽：问答与跑酷" aria-expanded={menu} onClick={()=>{dismissGuide();setMenu(v=>!v);}}><img src={appPath('/stellar/xuan_orb.webp')} alt=""/><span>星芽</span></button></aside>
 <dialog ref={dialog} className="xuan-panel" aria-label={panel==='runner'?'星际跑酷':'问星芽'} onCancel={e=>{e.preventDefault();setPanel(null);}} onClose={()=>setPanel(null)}><header><strong>{panel==='runner'?'星际跑酷':'问星芽'}</strong><button onClick={()=>setPanel(null)} aria-label="关闭随行面板">收起</button></header><div className="xuan-panel-content"><div hidden={panel!=='chat'}>{chatLoaded&&<Suspense fallback={<p role="status">正在打开问星芽…</p>}><Assistant key={identity} embedded embeddedEntry={entry}/></Suspense>}</div><div hidden={panel!=='runner'}>{gameLoaded&&<Suspense fallback={<p role="status">正在准备跑道…</p>}><Runner key={identity} active={panel==='runner'} onExit={()=>setPanel(null)}/></Suspense>}</div></div></dialog></>;
}
