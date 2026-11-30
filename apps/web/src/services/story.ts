export { STORY_SCENES } from '@keling/shared';
export function openStory() { window.dispatchEvent(new Event('keling-open-story')); }
