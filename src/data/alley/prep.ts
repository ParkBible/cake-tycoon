import type { Ingredient } from '../recipes';

// 문 열기 전 주방에서 하는 재료 손질. 날마다 하나이고 노는 법이 모두 다르다. 휘젓고, 문지르고, 긋는다.
// 셋 다 세 단계나 세 묶음으로 되어 있어서 깔끔하게 해낸 만큼 별을 세 개까지 받는다. 서툴러도 손질은 끝난다

export const PREP_IDS = ['whisk', 'zest', 'slice'] as const;
export type PrepId = (typeof PREP_IDS)[number];

export interface Prep {
  readonly name: string;
  /** 손질한 재료. 이 재료가 든 케이크가 그날 더 비싸게 팔린다 */
  readonly ingredient: Ingredient;
  /** 비싸게 팔리는 케이크를 부르는 말 */
  readonly cakeName: string;
}

export const PREPS: Readonly<Record<PrepId, Prep>> = {
  whisk: {
    name: '크림 젓기',
    ingredient: { kind: 'cream', id: 'fresh' },
    cakeName: '생크림 케이크',
  },
  zest: {
    name: '레몬 갈기',
    ingredient: { kind: 'sheet', id: 'vanilla' },
    cakeName: '바닐라 케이크',
  },
  slice: {
    name: '딸기 썰기',
    ingredient: { kind: 'topping', id: 'strawberry' },
    cakeName: '딸기 케이크',
  },
};

/** 1일차부터 차례로. 그날 메뉴에 있는 재료를 손질한다 */
export const PREP_BY_DAY: readonly PrepId[] = ['whisk', 'zest', 'slice'];

/** 손질한 재료가 든 케이크 하나에 더 받는 돈. 서툴러도 base는 받고, 별 하나마다 perStar가 더해진다 */
export const PREP_BONUS = { base: 2, perStar: 1 } as const;

/** 이만큼 애쓰면 서툴러도 손질이 끝난 것으로 친다. 못해서 갇히는 사람이 없어야 한다 */
export const PREP_LIMIT_MS = 20_000;

// ── 크림 젓기 ──

/** 크림이 튀지 않고 잘 저어지는 빠르기. 1초에 도는 바퀴 수 */
export interface WhiskPace {
  readonly min: number;
  readonly max: number;
}

export interface WhiskRules {
  /** 크림이 되직해질수록 더 빠르게 저어야 하고, 그만큼 덜 튄다 */
  readonly paces: readonly WhiskPace[];
  /** 알맞은 빠르기로 이만큼 저으면 크림이 한 단계 되직해진다 */
  readonly stageMs: number;
  /** 손이 움찔해도 거품기는 천천히 따라온다. 클수록 묵직하다 */
  readonly followMs: number;
  /** 잠깐 넘친 것으로는 튀지 않는다. 이만큼 계속 너무 빠르면 튄다 */
  readonly graceMs: number;
  /** 튄 크림을 닦는 시간. 이동안은 저어도 소용없다 */
  readonly wipeMs: number;
}

export const WHISK: WhiskRules = {
  paces: [
    { min: 0.5, max: 1.3 },
    { min: 1, max: 2 },
    { min: 1.6, max: 2.9 },
  ],
  stageMs: 2200,
  followMs: 320,
  graceMs: 220,
  wipeMs: 800,
};
/** 키를 누르고 있으면 거품기가 이 빠르기로 돌려고 한다. 눌렀다 떼면서 알맞은 빠르기를 맞춘다 */
export const WHISK_KEY_TURNS_PER_SEC = 3.4;

// ── 레몬 껍질 갈기 ──

/** 레몬의 한 면. 강판에 한 번 문지른 것을 1로 센다 */
export interface LemonFace {
  /** 이만큼 문지르면 노란 껍질이 다 갈려서 돌려도 된다 */
  readonly ready: number;
  /** 이만큼 문지르면 쓴 하얀 속까지 갈린다 */
  readonly pith: number;
}

export interface ZestRules {
  /** 껍질 두께가 면마다 달라서, 횟수를 세지 말고 빛깔을 봐야 한다 */
  readonly faces: readonly LemonFace[];
  /** ready의 이만큼을 갈면 빛깔이 옅어지기 시작한다. 곧 돌릴 때라고 귀띔한다 */
  readonly fadingPart: number;
  /** 강판 한쪽 끝에서 다른 쪽 끝까지 밀면 몇 번 문지른 것인지 */
  readonly graterStrokes: number;
  /** 아무리 빨리 문질러도 1초에 이만큼만 갈린다 */
  readonly maxStrokesPerSec: number;
  /** 확 문지른 것은 이만큼까지 이어서 마저 갈린다. 키는 한 번 누르면 한 번에 끝까지 문지르는 셈이라 꼭 있어야 한다 */
  readonly maxPendingStrokes: number;
  /** 레몬을 돌리는 시간. 이동안은 갈리지 않는다 */
  readonly turnMs: number;
}

export const ZEST: ZestRules = {
  faces: [
    { ready: 6, pith: 9.5 },
    { ready: 9, pith: 12.5 },
    { ready: 4.5, pith: 7.5 },
  ],
  fadingPart: 0.5,
  graterStrokes: 2,
  maxStrokesPerSec: 4.5,
  maxPendingStrokes: 1,
  turnMs: 550,
};
/** 갈리는 면의 빛깔. yellow와 fading은 아직 노랗고, ready면 돌릴 때이고, pith는 하얀 속이다 */
export const LEMON_SHADES = ['yellow', 'fading', 'ready', 'pith'] as const;
export type LemonShade = (typeof LEMON_SHADES)[number];

// ── 딸기 썰기 ──

export const DIRECTIONS = ['up', 'right', 'down', 'left'] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** 도마에 놓인 딸기 하나 */
export interface Berry {
  /** 꼭지에서 뾰족한 끝으로 향하는 쪽. 이쪽으로 그어야 예쁘게 썰린다 */
  readonly tip: Direction;
  /** 이 안에 못 그으면 삐뚤게 썰린다 */
  readonly waitMs: number;
}

/** 썰린 모양. crooked는 엉뚱한 쪽으로 긋거나 너무 오래 망설인 것 */
export const CUTS = ['sliced', 'crooked'] as const;
export type Cut = (typeof CUTS)[number];

export interface SliceRules {
  readonly berries: readonly Berry[];
  /** 썰린 딸기를 보여 주는 시간. 그다음 딸기가 굴러온다 */
  readonly revealMs: number;
  /** 예쁘게 썬 딸기 이만큼마다 별이 하나 */
  readonly berriesPerStar: number;
}

export const SLICE: SliceRules = {
  berries: [
    { tip: 'down', waitMs: 3200 },
    { tip: 'right', waitMs: 2200 },
    { tip: 'up', waitMs: 1900 },
    { tip: 'left', waitMs: 1700 },
    { tip: 'down', waitMs: 1500 },
    { tip: 'right', waitMs: 1300 },
  ],
  revealMs: 480,
  berriesPerStar: 2,
};

/** 손질하는 동안 화면에 적어 두는 말 */
export const PREP_HINTS: Readonly<Record<PrepId, string>> = {
  whisk: '빙글빙글 저어서 바늘을 노란 칸에 맞춰요!',
  zest: '좌우로 문지르다가 빛깔이 옅어지면 돌려요!',
  slice: '꼭지에서 뾰족한 끝 쪽으로 쓱 그어요!',
};
