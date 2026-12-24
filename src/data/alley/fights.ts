import type { GangId } from './cast';

// 골목 싸움. 민구는 케이크를 만들 손이라 주먹을 쓰지 않는다. 피하다가 빈틈이 보이면 이마에 딱밤을 놓는다.
// 동네 일의 놀이와 달리 맞을 수는 있지만, 여기서도 막혀서 못 넘어가는 일은 없다

/** high는 머리를 노리는 주먹, low는 다리를 거는 발 */
export type StrikeHeight = 'high' | 'low';
export type DodgeMove = 'duck' | 'jump';

/** 무엇으로 피해야 하는지 */
export const DODGE_FOR: Readonly<Record<StrikeHeight, DodgeMove>> = { high: 'duck', low: 'jump' };

export interface FightRules {
  /** 눌러야 할 버튼만 또렷하게 보여 줄지. 처음 싸우는 상대에게만 켠다 */
  readonly isCoached: boolean;
  /** 덤비기 전에 몸을 뒤로 빼는 시간. 짧을수록 어렵다 */
  readonly windupMs: number;
  /** 딱밤을 놓을 수 있게 비틀거리는 시간. 놓치면 같은 공격을 한 번 더 한다 */
  readonly openingMs: number;
  /** 딱밤 한 대마다 하나. 여기 적힌 공격을 차례로 다 피해야 빈틈이 생긴다 */
  readonly rounds: readonly (readonly StrikeHeight[])[];
}

/** 날마다 한 명씩 나온다. 뒤로 갈수록 빠르고 연달아 덤빈다 */
export const FIGHTS: Readonly<Record<GangId, FightRules>> = {
  chan: {
    isCoached: true,
    windupMs: 900,
    openingMs: 1800,
    rounds: [['high'], ['low'], ['high', 'low']],
  },
  duchil: {
    isCoached: false,
    windupMs: 760,
    openingMs: 1500,
    rounds: [['low'], ['high', 'high'], ['low', 'high']],
  },
  sanggu: {
    isCoached: false,
    windupMs: 580,
    openingMs: 1300,
    rounds: [['high'], ['low', 'high'], ['high', 'high', 'low'], ['low', 'high', 'low']],
  },
};

export const FIGHT = {
  /** 이만큼 맞으면 주저앉는다. 숨을 고르고 다시 일어난다 */
  hearts: 3,
  readyMs: 900,
  /** 주먹이나 발이 닿기까지. 이 끝에 피하고 있으면 안 맞는다 */
  strikeMs: 140,
  /** 한 번 숙이거나 뛰어서 피하고 있는 시간. 덤비려는 것을 보고 눌렀으면 그 공격이 지나갈 때까지 늘어난다 */
  dodgeMs: 520,
  /** 공격이 지나가고도 이만큼은 더 피하고 있는다 */
  graceMs: 120,
  jumpHeight: 22,
  /** 피한 다음 숨 돌리는 틈 */
  recoverMs: 260,
  hurtMs: 750,
  flickMs: 650,
  downMs: 1700,
  /** 민구가 주저앉을 때마다 상대도 지쳐서 이만큼씩 느려진다 */
  tiredScale: 1.3,
  /** 이만큼 주저앉으면 보리가 달려와 짖고, 상대가 한눈파는 사이에 딱밤을 놓는다 */
  downsUntilRescue: 3,
  rescueMs: 2200,
} as const;

/** 싸우는 동안 판에 적어 두는 말 */
export const FIGHT_HINTS = {
  ready: '피하다가 빈틈이 보이면 딱밤!',
  high: '주먹이다! 숙여!',
  low: '발이다! 뛰어!',
  recover: '잘 피했다!',
  opening: '빈틈이다! 지금 눌러!',
  flick: '딱!!',
  hurt: '윽!',
  down: '…아직이다. 다시 일어난다.',
  rescue: '왈왈왈! 보리가 달려왔다!',
} as const;
