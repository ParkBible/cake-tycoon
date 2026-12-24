import type { NeighborId } from './cast';
import type { ErrandId } from './errands';

// 이웃과 친해진 만큼 차는 하트. 몇 개인지는 따로 저장하지 않고 지금까지 한 일로 센다 (core/alley/neighbors.ts)

/** 마음을 여는 이웃. 유나는 다시 만나는 날부터 넣는다 (PLAN2.md 7장 V4) */
export const FRIEND_IDS = ['deokbae', 'tea-grandpa', 'sundeok'] as const satisfies NeighborId[];
export type FriendId = (typeof FRIEND_IDS)[number];

export const MAX_HEARTS = 3;

interface HeartDeeds {
  /** 도와주면 하트가 하나씩 차는 동네 일. 차 우리기는 민구가 배우는 일이라 넣지 않는다 */
  readonly errands: readonly ErrandId[];
  /** 메인 이야기를 함께 하면 하트가 하나 차는 날 */
  readonly storyDays: readonly number[];
}

/** 이웃마다 하트가 차는 일. 들어준 부탁(favors.ts)도 하나씩 채운다 */
export const HEART_DEEDS: Readonly<Record<FriendId, HeartDeeds>> = {
  deokbae: { errands: ['boxes', 'truck'], storyDays: [] },
  'tea-grandpa': { errands: ['janggi', 'sign'], storyDays: [] },
  sundeok: { errands: [], storyDays: [2] },
};
