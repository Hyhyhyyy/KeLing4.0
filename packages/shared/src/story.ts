import story from './story-scenes.json';

export interface StoryScene {
  id: string;
  title: string;
  source: string;
  quote: string;
  sourceUrl: string;
  world: string;
  worldHighlights: string[];
  function: string;
  functionHighlights: string[];
  paragraph: string;
  paragraphHighlights: string[];
}

export const STORY_VERSION = story.version;
export const STORY_SCENES: readonly StoryScene[] = story.scenes;
