import type { CustomerLook, TroublemakerKind } from './customers';

/** 말썽꾼이 한 번 찾아오는 것. 누가 언제 오는지 미리 정해 둔다 */
export interface Visit {
  readonly kind: TroublemakerKind;
  readonly look: CustomerLook;
  /** 문을 열고 이만큼 지나면 온다. 자리가 없으면 나는 대로 앉는다 */
  readonly atMs: number;
}

export const TROUBLE = {
  /** 무서운 손님의 기세 한 칸이 버티는 시간. 째려볼 때마다 한 칸이 바로 꺾인다 */
  scaryMsPerHeart: 3600,
  /** 무서운 손님이 앉아 있는 동안 다른 손님의 인내심이 이만큼 빨리 준다 */
  scaredDrainScale: 1.6,
  /** 먹튀 손님이 케이크를 받아 한입에 먹는 시간. 날아온 케이크를 받는 시간까지 들어 있다 */
  gulpMs: 700,
  /** 몰래 빠져나가는 시간. 이 안에 눌러야 잡는다 */
  sneakMs: 2000,
  /** 잡으면 원래 받을 돈의 몇 배를 받는지 */
  caughtPayScale: 2,
  /** 쫓아내거나 잡은 뒤 새 손님이 안 오는 시간. 연달아 누르던 손이 방금 앉은 손님에게 엉뚱한 케이크를 건네지 않게 한다 */
  reliefMs: 1000,
} as const;
