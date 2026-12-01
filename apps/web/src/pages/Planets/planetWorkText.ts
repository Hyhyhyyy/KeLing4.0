import { PLANET_WORK_SUBSTAGES, type PlanetWorkActivity, type PlanetWorkStep } from '@keling/shared';

const activities:Record<PlanetWorkActivity,string>={searching:'联网检索中',drafting:'正在组织内容',validating:'正在检查结构',reviewing:'正在核对内容',repairing:'正在修订并复核',visual_search:'正在检索形象',visual_design:'正在设计形象',visual_reference:'正在参考原图',rendering:'正在绘制',packaging:'正在保存',reusing_evidence:'沿用本次资料',ready:'准备就绪',unavailable:'暂未完成'};

/** Only server-observed, catalogued substages become current-work labels. */
export function planetWorkCurrentText(step:Pick<PlanetWorkStep,'id'|'activity'|'substage'>):string {
 const detail=step.substage?PLANET_WORK_SUBSTAGES[step.substage]:undefined;
 if(detail?.step===step.id)return detail.label;
 return step.activity?activities[step.activity]:'';
}
