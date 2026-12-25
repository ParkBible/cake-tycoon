import { LEMON_CAKE } from '../music/lemonCake';
import type { Actor, StoryCut, StoryLine } from '../story';

/** 문을 닫고 둘만 남은 가게 */
export const AFTER_WORK: readonly Actor[] = [
  { person: 'mingu', pose: 'stand', spot: 'beside-table' },
  { person: 'saemi', pose: 'stand', spot: 'door' },
];

/** 그날 저녁 이야기보다 먼저 보는 짧은 장면 하나 */
export const eveningCut =
  (actors: readonly Actor[]) =>
  (...lines: readonly StoryLine[]): StoryCut => ({
    backdrop: 'shop-evening',
    actors,
    cake: null,
    music: LEMON_CAKE,
    lines,
  });
