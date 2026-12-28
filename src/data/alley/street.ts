import type { PasserbyLook } from './cast';

// 골목에서 무엇이 어디에 있고 얼마나 빨리 걷는지. 배경 그림(art/sprites/stage/alley.ts)도 같은 좌표로 그린다.
// 길이는 화면에 키워서 보여 주기 전의 픽셀(px)이다 (config.ts의 STORY_STAGE_SCALE)

/** 골목 전체 폭. 가로 화면 세 개 */
export const ALLEY_WIDTH = 960;

export type AlleyPlaceId =
  'shop' | 'truck' | 'teahouse' | 'bus-stop' | 'park' | 'ambush' | 'bakery';
/** 장소마다 민구가 가서 서는 자리. 함께 걷는 사람은 한 걸음 앞에 서서, 거기 있는 이웃과 겹치지 않는다 */
export const ALLEY_PLACES: Readonly<Record<AlleyPlaceId, number>> = {
  shop: 160,
  truck: 232,
  teahouse: 470,
  'bus-stop': 592,
  park: 724,
  /** 공원 앞 빈터. 양아치 셋이 나란히 막아설 만큼 비어 있다 */
  ambush: 734,
  bakery: 850,
};

/** 민구가 걸을 수 있는 범위 */
export const WALK_RANGE = { min: 90, max: 930 } as const;
/** 이만큼 나가면 골목 끝을 넘어가서 안 보인다 */
export const OFFSTAGE = 30;

export const WALK_SPEED = {
  /** 이웃한 일까지 5초 안에 가야 지루하지 않다 */
  mingu: 84,
  /** 가게로 돌아갈 때. 이미 지나온 길이라 골목 끝에서도 5초 안에 오게 뛴다 */
  home: 160,
  /** 짐을 들었거나 누구와 나란히 걸을 때 */
  together: 76,
  /** 보리가 따라올 때. 민구가 더 빨리 뛰면 보리도 그만큼 뛴다 */
  follow: 110,
  /** 싸우는 민구를 도우러 보리가 달려올 때 */
  rescue: 240,
  /** 볼일을 마친 사람이 돌아가거나 양아치가 달아날 때. 민구가 뛰는 속도와도 달라야 나란히 포개져 가지 않는다 */
  leave: 220,
  /** 이야기 도중에 어슬렁어슬렁 나타날 때 */
  enter: 120,
  /** 한결이 떠날 때. 누가 노려봐도 서두르지 않아서 민구보다 느리다 */
  saunter: 60,
} as const;

/** 나란히 걷거나 마주 설 때 두 사람 사이 */
export const TALK_DISTANCE = 34;
/** 서 있는 사람끼리 두는 가장 가까운 거리. 이보다 가까우면 몸이 겹쳐 보인다 */
export const ELBOW_ROOM = 28;
/** 키보드로 말을 걸 수 있는 거리 */
export const REACH = 40;
/** 싸울 때 두 사람 사이. 팔다리를 뻗어야 닿는다 */
export const FIGHT_DISTANCE = 44;
/** 이야기 도중에 나타나는 사람은 설 자리에서 이만큼 떨어진 화면 밖에서 걸어온다 */
export const ENTER_DISTANCE = 190;

/** 아침마다 골목을 지나가는 사람들. 첫 화면에서는 이웃 뒤에 가리지 않게 떨어진 데서 시작한다. heading은 오른쪽으로 가면 1, 왼쪽이면 -1 */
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
  /** 서 있는 이웃 뒤를 1.5초 안에 지나간다 */
  walkSpeed: 40,
  /** 걷는 민구보다 훨씬 빨라야 나란히 겹친 채로 달리지 않는다 */
  fleeSpeed: 130,
  /** 이만큼 멀어지면 다시 제 걸음으로 걷는다 */
  calmDistance: 110,
  /** 같은 쪽으로 가는 앞사람과 두는 거리 */
  gap: 34,
  /** 놀란 사람이 이만큼 뒤까지 뛰어오면 앞사람도 덩달아 뛴다. gap보다 길어야 길이 막히지 않는다 */
  nudgeDistance: 44,
} as const;
/** 이야기 도중에 양아치나 한결이 끼어들면 다들 멀찍이서 구경한다. 이야기하는 사람들 뒤로 겹치지 않을 만큼 멀다 */
export const STANDOFF_FEAR = { fearDistance: 150, calmDistance: 180 } as const;
/** 이야기를 건너뛰면 행인에게는 이만큼 흐른 것으로 친다. 싸움을 구경하러 물러날 만큼이다 */
export const SKIPPED_MS = 2000;
/** 민구에게서 이만큼 안으로 들어오면 놀란다. 날마다 조금씩 덜 무서워한다 */
export const FEAR_DISTANCES = [52, 42, 32] as const;

/** 가로등에서 내려온 새끼 고양이가 앉는 자리 */
export const KITTEN_REST_X = 574;

export const BORI = {
  /** 친해지기 전에는 민구가 이만큼 다가오면 짖는다 */
  barkDistance: 70,
  /** 어제 별 셋을 다 땄으면 민구가 이만큼 다가올 때부터 꼬리를 흔든다 */
  wagDistance: 200,
  /** 코앞까지 와도 이만큼은 더 흔들다가 짖는다. 민구가 가게로 뛰어서 지나가는 시간(140px / 160 = 0.875초)보다 짧아야 그때도 들킨다 */
  pretendAfterMs: 800,
  /** 친해진 뒤에는 이만큼 뒤에서 따라온다 */
  followDistance: 26,
  /** 바로 뒤에 누가 있으면 더 떨어져서 앉는다 */
  farDistance: 60,
  /** 이보다 멀어지면 다시 쫓아온다 */
  leashLength: 39,
} as const;
