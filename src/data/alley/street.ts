import type { PasserbyLook } from './cast';

// 골목에서 무엇이 어디에 있고 얼마나 빨리 걷는지. 배경 그림(art/sprites/stage/alley.ts)도 같은 좌표로 그린다.
// 길이는 화면에 키워서 보여 주기 전의 픽셀(px)이다 (config.ts의 STORY_STAGE_SCALE)

/** 골목 전체 폭. 가로 화면 세 개 */
export const ALLEY_WIDTH = 960;

export type AlleyPlaceId = 'shop' | 'truck' | 'teahouse' | 'bus-stop' | 'park' | 'bakery';
/** 장소마다 민구가 가서 서는 자리. 함께 걷는 사람은 한 걸음 앞에 서서, 거기 있는 이웃과 겹치지 않는다 */
export const ALLEY_PLACES: Readonly<Record<AlleyPlaceId, number>> = {
  shop: 160,
  truck: 232,
  teahouse: 470,
  'bus-stop': 592,
  park: 724,
  bakery: 850,
};

/** 민구가 걸을 수 있는 범위 */
export const WALK_RANGE = { min: 96, max: 930 } as const;
/** 이만큼 나가면 골목 끝을 넘어가서 안 보인다 */
export const OFFSTAGE = 30;

export const WALK_SPEED = {
  /** 이웃한 일까지 5초 안에 가야 지루하지 않다 */
  mingu: 84,
  /** 가게 문을 열러 돌아갈 때. 이미 지나온 길이라 골목 끝에서도 5초 안에 오게 뛴다 */
  home: 160,
  /** 짐을 들었거나 누구와 나란히 걸을 때 */
  together: 76,
  /** 볼일을 마친 사람이 돌아가거나, 보리가 따라올 때 */
  hurry: 110,
} as const;

/** 나란히 걷거나 마주 설 때 두 사람 사이 */
export const TALK_DISTANCE = 34;
/** 키보드로 말을 걸 수 있는 거리 */
export const REACH = 40;

/** 아침마다 골목을 지나가는 사람들. heading은 오른쪽으로 가면 1, 왼쪽이면 -1 */
export const PASSERSBY: readonly {
  readonly look: PasserbyLook;
  readonly x: number;
  readonly heading: 1 | -1;
}[] = [
  { look: 'bob', x: 340, heading: 1 },
  { look: 'short', x: 540, heading: 1 },
  { look: 'curly', x: 700, heading: -1 },
  { look: 'bun', x: 900, heading: -1 },
];
/** 민구가 가까이 오면 화들짝 놀라 달아난다 */
export const PASSERBY = {
  walkSpeed: 30,
  /** 민구보다 빨라야 나란히 겹친 채로 달리지 않는다 */
  fleeSpeed: 104,
  /** 이만큼 멀어지면 다시 제 걸음으로 걷는다 */
  calmDistance: 110,
  /** 같은 쪽으로 가는 앞사람과 두는 거리 */
  gap: 34,
} as const;
/** 민구에게서 이만큼 안으로 들어오면 놀란다. 날마다 조금씩 덜 무서워한다 */
export const FEAR_DISTANCES = [52, 42, 32] as const;

export const BORI = {
  /** 친해지기 전에는 민구가 이만큼 다가오면 짖는다 */
  barkDistance: 70,
  /** 친해진 뒤에는 이만큼 뒤에서 따라온다 */
  followDistance: 26,
  /** 이보다 멀어지면 다시 쫓아온다 */
  leashLength: 39,
} as const;
