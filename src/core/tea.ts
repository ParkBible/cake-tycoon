import { GLASS_STEPS } from '../data/glass';
import type { Rng } from './rng';

/** 냉차를 파는 날의 규칙 */
export interface TeaService {
  /** 한 잔 값. 팁은 따로 받는다 */
  readonly price: number;
  /** 빈 잔이 넘칠 때까지 */
  readonly pourMs: number;
  /** 이만큼은 차야 내줄 수 있다. 1이면 넘친다 */
  readonly readyLevel: number;
  /** 케이크를 하나 시키는 손님 가운데 냉차도 찾는 비율 */
  readonly thirstyShare: number;
  /** 냉차를 찾는 손님 가운데 케이크는 안 시키는 비율 */
  readonly teaOnlyShare: number;
}

/** 냉차를 따르는 잔 하나. level은 0이면 비었고 1이면 넘친다 */
export type Glass =
  | { readonly status: 'empty' | 'spilled' }
  | { readonly status: 'pouring' | 'short' | 'ready'; readonly level: number };

export const EMPTY_GLASS: Glass = { status: 'empty' };

/** 지금 멈추면 손님에게 내줄 수 있을 만큼 찼는지 */
export function isFilledEnough(level: number, { readyLevel }: TeaService): boolean {
  return level >= readyLevel;
}

/** 잔을 누른다. 비었으면 따르고, 따르던 중이면 멈춘다. 덜 찼으면 마저 따르고, 넘쳤으면 치운다 */
export function pressGlass(glass: Glass, tea: TeaService): Glass {
  switch (glass.status) {
    case 'empty':
      return { status: 'pouring', level: 0 };
    case 'short':
      return { ...glass, status: 'pouring' };
    case 'pouring':
      return { ...glass, status: isFilledEnough(glass.level, tea) ? 'ready' : 'short' };
    case 'spilled':
      return EMPTY_GLASS;
    case 'ready':
      return glass;
  }
}

export function tickGlass(glass: Glass, dtMs: number, { pourMs }: TeaService): Glass {
  if (glass.status !== 'pouring') return glass;
  const level = glass.level + dtMs / pourMs;
  return level >= 1 ? { status: 'spilled' } : { ...glass, level };
}

/** 잔이 몇 번째 그림만큼 찼는지. 따르기 시작하자마자 1이 돼서 눌린 것이 바로 보인다 */
export function glassStep(glass: Glass): number {
  return 'level' in glass ? Math.ceil(glass.level * GLASS_STEPS) : 0;
}

export type GlassNews =
  /** 잔이 한 단계 더 찼다 */
  | { readonly type: 'tea-rising'; readonly step: number }
  /** 이제 멈추면 내줄 수 있다 */
  | { readonly type: 'tea-enough' }
  | { readonly type: 'tea-spilled' };

/** 따르는 동안 잔에 생긴 일 */
export function glassNews(before: Glass, after: Glass, tea: TeaService): readonly GlassNews[] {
  if (before.status !== 'pouring') return [];
  if (after.status !== 'pouring') return [{ type: 'tea-spilled' }];
  const step = glassStep(after);
  return [
    ...(step > glassStep(before) ? [{ type: 'tea-rising', step } as const] : []),
    ...(!isFilledEnough(before.level, tea) && isFilledEnough(after.level, tea)
      ? [{ type: 'tea-enough' } as const]
      : []),
  ];
}

/** 케이크 하나를 시키려던 손님이 실제로 무엇을 시킬지 */
export type TeaWish = 'cake-only' | 'cake-and-tea' | 'tea-only';

export function pickTeaWish({ thirstyShare, teaOnlyShare }: TeaService, rng: Rng): TeaWish {
  if (rng.next() >= thirstyShare) return 'cake-only';
  return rng.next() < teaOnlyShare ? 'tea-only' : 'cake-and-tea';
}
