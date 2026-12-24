// 골목에서 무엇이 어디에 있고 얼마나 빨리 걷는지. 배경 그림(art/sprites/stage/alley.ts)도 같은 좌표로 그린다.
// 길이는 화면에 키워서 보여 주기 전의 픽셀(px)이다 (config.ts의 STORY_STAGE_SCALE)

/** 골목 전체 폭. 가로 화면 세 개 */
export const ALLEY_WIDTH = 960;

export type AlleyPlaceId = 'shop' | 'truck' | 'teahouse' | 'bus-stop' | 'park' | 'bakery';
/** 장소마다 민구가 가서 서는 자리 */
export const ALLEY_PLACES: Readonly<Record<AlleyPlaceId, number>> = {
  shop: 160,
  truck: 330,
  teahouse: 470,
  'bus-stop': 612,
  park: 724,
  bakery: 850,
};

/** 민구가 걸을 수 있는 범위 */
export const WALK_RANGE = { min: 96, max: 930 } as const;

export const WALK_SPEED = {
  /** 이웃한 일까지 5초 안에 가야 지루하지 않다 */
  mingu: 84,
  /** 짐을 들었거나 누구와 나란히 걸을 때 */
  together: 64,
  /** 볼일을 마친 사람이 돌아가거나, 보리가 따라올 때 */
  hurry: 110,
} as const;

/** 나란히 걷거나 마주 설 때 두 사람 사이 */
export const TALK_DISTANCE = 30;
/** 키보드로 말을 걸 수 있는 거리 */
export const REACH = 40;

/** 지나가는 사람들. 민구가 가까이 오면 화들짝 놀라 달아난다 */
export const PASSERBY = {
  walkSpeed: 20,
  fleeSpeed: 78,
  /** 이만큼 멀어지면 다시 제 걸음으로 걷는다 */
  calmDistance: 110,
} as const;
/** 민구에게서 이만큼 안으로 들어오면 놀란다. 날마다 조금씩 덜 무서워한다 */
export const FEAR_DISTANCES = [52, 42, 32] as const;
