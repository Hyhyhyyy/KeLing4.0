import type { GenerationFailure } from '@keling/shared';
import { generationFailureText } from '@keling/shared';
import { Link } from 'react-router-dom';
import { NavigationArrow } from '../../components/NavigationArrow';
import { appPath } from '../../services/appPath';
import { recoveryRoute, type RecoveryFields, type PlanetGenerationReport, type PlanetReportContext } from '../../services/planets';
import './PlanetRecovery.css';

const recordedPlanetMessage='该星球目前在黑洞的另一端，已记录至星际开发者中控，等待联盟星舰开辟后再来探索。';

export function PlanetRecovery({input,failure,fields,onChange,onRetry,onRecord,busy,recording,error,recorded}:{input:PlanetReportContext;failure?:GenerationFailure;fields:RecoveryFields;onChange:(value:RecoveryFields)=>void;onRetry:()=>void;onRecord:()=>void;busy:boolean;recording:boolean;error:string;recorded:boolean}) {
  const route=failure?recoveryRoute(failure):{title:'接回这条探索航线',action:'重新探索',message:'原来的主题与补充资料已装回行囊。',target:'',expand:true};
  const disabled=busy||recording;
  return <section className="planet-recovery" aria-labelledby="planet-recovery-title" aria-busy={disabled}>
    <header className="planet-recovery-heading"><img src={appPath('/stellar/mascot_mentor.webp')} alt=""/><div><span>探索信号 · {input.subject}</span><h2 id="planet-recovery-title">{route.title}</h2><p>{route.message}</p></div></header>
    {failure&&<p className="planet-recovery-reason" role="alert">{generationFailureText(failure)}</p>}
    {route.target==='model'&&<a className="planet-recovery-setting" href="#planet-generator-model">查看当前模型</a>}{route.target==='input'&&<a className="planet-recovery-setting" href="#planet-generator-subject">返回探索表单</a>}
    {!route.target&&<details className="planet-recovery-supplement" key={failure?.code||'restore'} open={route.expand||undefined}><summary>补充探索线索</summary><div className="planet-recovery-fields">
      <label>这里的主题指什么<textarea aria-label="这里的主题指什么" rows={2} maxLength={1000} value={fields.meaning} disabled={disabled} onChange={e=>onChange({...fields,meaning:e.target.value})} placeholder="别称、场景，或你说的具体含义"/></label>
      {input.subject.includes('飞盘')&&<div className="planet-recovery-choices" aria-label="选择飞盘方向">{['团队飞盘','掷准飞盘','其他飞盘玩法'].map(value=><button type="button" key={value} disabled={disabled} aria-pressed={fields.meaning===value} onClick={()=>onChange({...fields,meaning:value})}>{value}</button>)}</div>}
      <label>这次想学什么<textarea aria-label="这次想学什么" rows={2} maxLength={1000} value={fields.learning} disabled={disabled} onChange={e=>onChange({...fields,learning:e.target.value})} placeholder="例如：入门动作、比赛规则，或一个具体问题"/></label>
      <label>资料链接<span className="planet-recovery-label-note">每行一条，最多 3 条，每条 300 字符</span><textarea aria-label="资料链接" rows={3} value={fields.links} disabled={disabled} onChange={e=>onChange({...fields,links:e.target.value})} placeholder="https://…" inputMode="url" spellCheck={false}/></label>
    </div>
    <p className="planet-recovery-note">补充内容用于澄清语境；资料链接需经联网核对后使用。</p></details>}
    {error&&<p className="planet-error" role="alert">{error}</p>}
    <div className="planet-recovery-actions">{route.target==='login'?<Link className="planet-primary" to="/login">前往登录<NavigationArrow/></Link>:<button type="button" className="planet-primary" disabled={disabled} onClick={onRetry}>{busy?'正在重新探索…':route.action}<NavigationArrow/></button>}<span>重新联网检索并生成</span><button type="button" disabled={disabled||recorded||!failure} onClick={onRecord}>{recording?'正在记录…':recorded?'已记录待探索星球':'记录待探索星球'}</button></div>
    {recorded&&<p className="planet-recovery-recorded" role="status">{recordedPlanetMessage}</p>}
  </section>;
}

export function PendingPlanets({reports,busy,error,onRestore,onReload}:{reports:PlanetGenerationReport[];busy:boolean;error:string;onRestore:(report:PlanetGenerationReport)=>void;onReload:()=>void}) {
  if(!reports.length&&!error)return null;
  return <section className="planet-pending" aria-labelledby="planet-pending-title"><header><h2 id="planet-pending-title">待探索星球</h2><span>已记录 · 尚未生成</span></header>{error&&<p className="planet-error" role="alert">{error}<button type="button" onClick={onReload} disabled={busy}>重新读取</button></p>}<ul>{reports.map(report=><li key={report.id}><div><h3>{report.subject}</h3><p>{report.level} · {report.questionCount} 题</p><p>{report.failure.message}</p></div><button type="button" disabled={busy} onClick={()=>onRestore(report)}>接回航线<NavigationArrow/></button></li>)}</ul></section>;
}
