export const CUSTOMER_KINDS = ['normal', 'easygoing', 'hasty', 'group', 'vip'] as const;
export type CustomerKind = (typeof CUSTOMER_KINDS)[number];
/** 정해 둔 때에만 찾아와 장사를 훼방 놓는 사람 (data/troublemakers.ts). 손님 비율로는 오지 않는다 */
export type TroublemakerKind = 'scary' | 'runner';
/** 자리에 앉을 수 있는 모두. 부탁과 손님 비율에는 CustomerKind만 나온다 */
export type SeatedKind = CustomerKind | TroublemakerKind;

/** 케이크를 통째로 정해 주거나, 재료 하나만 정하고 나머지는 무엇이든 좋다고 한다 */
export type OrderStyle = 'whole-cake' | 'one-ingredient';

export interface CustomerTraits {
  /** 하트 하나가 버티는 시간에 곱한다. 작을수록 금방 화낸다 */
  readonly patienceScale: number;
  /** 한 번에 주문하는 케이크 수 */
  readonly cakeCount: number;
  readonly tipMultiplier: number;
  readonly orderStyle: OrderStyle;
}

const NORMAL_TRAITS: CustomerTraits = {
  patienceScale: 1,
  cakeCount: 1,
  tipMultiplier: 1,
  orderStyle: 'whole-cake',
};

/** 게임 안에서 부르는 이름. 종류보다 겉모습이 먼저 보이는 손님은 겉모습으로 부른다 */
export const CUSTOMER_NAMES: Readonly<Record<CustomerKind, string>> = {
  normal: '보통 손님',
  easygoing: '밀짚모자 손님',
  hasty: '급한 손님',
  group: '단체 손님',
  vip: 'VIP',
};

/** 손님 종류별 비율. 합이 1이 아니어도 되고, 없는 종류는 오지 않는다 */
export type CustomerMix = Readonly<Partial<Record<CustomerKind, number>>>;

export const CUSTOMER_TRAITS: Readonly<Record<CustomerKind, CustomerTraits>> = {
  normal: NORMAL_TRAITS,
  easygoing: { ...NORMAL_TRAITS, orderStyle: 'one-ingredient' },
  hasty: { ...NORMAL_TRAITS, patienceScale: 0.5 },
  // 케이크를 두 개 만드는 동안 기다려야 해서 조금 더 느긋하다
  group: { ...NORMAL_TRAITS, patienceScale: 1.5, cakeCount: 2 },
  vip: { ...NORMAL_TRAITS, patienceScale: 0.7, tipMultiplier: 3 },
};

// ── 겉모습 ──

/** 특별한 표시가 없는 사람들. 보통 손님과 단체 손님으로 돌아가며 온다 */
const EVERYDAY_LOOKS = [
  'bob',
  'short',
  'student',
  'granny',
  'curly',
  'messy',
  'bun',
  'grandpa',
] as const;

/** 손님 그림 하나하나의 이름. 그림은 art/sprites/customers.ts에 있다 */
export const CUSTOMER_LOOKS = [
  ...EVERYDAY_LOOKS,
  'relaxed',
  'hurried',
  'noble',
  'sanggu',
  'duchil',
  'chan',
] as const;
export type CustomerLook = (typeof CUSTOMER_LOOKS)[number];

export const CUSTOMER_MOODS = ['calm', 'upset'] as const;
export type CustomerMood = (typeof CUSTOMER_MOODS)[number];

/** 하트가 이만큼 남으면 얼굴을 찡그린다. 하트를 세지 않아도 누가 급한지 보이게 하려는 것 */
export const UPSET_HEARTS = 2;

export interface CustomerParty {
  readonly peopleCount: number;
  readonly looks: readonly CustomerLook[];
}

/** 종류마다 겉모습이 달라야 말풍선을 보기 전에 누구부터 챙길지 정할 수 있다 */
export const CUSTOMER_PARTIES: Readonly<Record<CustomerKind, CustomerParty>> = {
  normal: { peopleCount: 1, looks: EVERYDAY_LOOKS },
  easygoing: { peopleCount: 1, looks: ['relaxed'] },
  hasty: { peopleCount: 1, looks: ['hurried'] },
  group: { peopleCount: 2, looks: EVERYDAY_LOOKS },
  vip: { peopleCount: 1, looks: ['noble'] },
};
