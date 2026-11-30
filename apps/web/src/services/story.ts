export { STORY_SCENES, STORY_VERSION } from '@keling/shared';
export function openStory() { window.dispatchEvent(new Event('keling-open-story')); }
