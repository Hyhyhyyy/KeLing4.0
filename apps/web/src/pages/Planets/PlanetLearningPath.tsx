import { TitleMascot, type TitleKind } from '../../components/ModuleTitle';
import './PlanetTeaching.css';

export type PlanetLearningStage = 'learn' | 'practice' | 'teach';

export function PlanetLearningPath({stage,disabled,onSelect}:{stage:PlanetLearningStage;disabled:boolean;onSelect:(stage:PlanetLearningStage)=>void}) {
  const steps = [
    {id:'learn' as const,number:'01',label:'学习导航',art:'voyage' as TitleKind},
    {id:'practice' as const,number:'02',label:'探索练习',art:'notes' as TitleKind},
    {id:'teach' as const,number:'03',label:'教重明',art:'ai' as TitleKind},
  ];
  return <nav className="planet-learning-path" aria-label="探索阶段">{steps.map(step=><button key={step.id} type="button" className={step.id==='teach'?'planet-teach-step':undefined} disabled={disabled} aria-label={step.label} aria-current={stage===step.id?'step':undefined} onClick={()=>onSelect(step.id)}><TitleMascot kind={step.art}/><span className="planet-path-copy"><span className="planet-path-number" aria-hidden="true">{step.number}</span><strong>{step.label}</strong></span></button>)}</nav>;
}
