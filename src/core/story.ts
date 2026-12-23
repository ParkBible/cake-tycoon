import { STORIES, STORY_IDS, type StoryId } from '../data/story';
import type { SaveData } from './save';
import { isCleared, type Stars } from './scoring';

/** 볼 수 있는 이야기인지. 봤는지와는 상관없다 */
export function isStoryOpen(save: SaveData, id: StoryId): boolean {
  const { afterDay } = STORIES[id];
  return afterDay === null || isCleared(save.stars[afterDay] ?? 0);
}

/** 열렸는데 아직 안 본 이야기인지 */
export function isStoryNew(save: SaveData, id: StoryId): boolean {
  return isStoryOpen(save, id) && !save.seenStories.includes(id);
}

/**
 * 이 날 정산이 끝난 뒤 이어서 보여 줄 이야기. 없거나 이미 봤으면 null.
 * 저장된 별은 가장 잘한 기록이라, 예전에 깬 날을 이번에 못 채웠을 때를 가리려고 이번 별도 받는다
 */
export function newStoryAfter(save: SaveData, day: number, stars: Stars): StoryId | null {
  if (!isCleared(stars)) return null;
  return STORY_IDS.find((id) => STORIES[id].afterDay === day && isStoryNew(save, id)) ?? null;
}

export function markStorySeen(save: SaveData, id: StoryId): SaveData {
  if (save.seenStories.includes(id)) return save;
  return { ...save, seenStories: [...save.seenStories, id] };
}
