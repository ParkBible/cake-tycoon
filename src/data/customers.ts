export const CUSTOMER_KINDS = ['normal', 'hasty', 'group', 'vip'] as const;
export type CustomerKind = (typeof CUSTOMER_KINDS)[number];

export interface CustomerTraits {
  /** 하트 하나가 버티는 시간에 곱한다. 작을수록 금방 화낸다 */
  readonly patienceScale: number;
  /** 한 번에 주문하는 케이크 수 */
  readonly cakeCount: number;
  readonly tipMultiplier: number;
}

/** 손님 종류별 비율. 합이 1이 아니어도 되고, 없는 종류는 오지 않는다 */
export type CustomerMix = Readonly<Partial<Record<CustomerKind, number>>>;

export const CUSTOMER_TRAITS: Readonly<Record<CustomerKind, CustomerTraits>> = {
  normal: { patienceScale: 1, cakeCount: 1, tipMultiplier: 1 },
  hasty: { patienceScale: 0.5, cakeCount: 1, tipMultiplier: 1 },
  // 케이크를 두 개 만드는 동안 기다려야 해서 조금 더 느긋하다
  group: { patienceScale: 1.5, cakeCount: 2, tipMultiplier: 1 },
  vip: { patienceScale: 0.7, cakeCount: 1, tipMultiplier: 3 },
};
