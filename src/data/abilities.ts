/** 민구의 능력치. 아침 골목에서 오르고 그날 장사에 보탬이 된다 (PLAN2.md 3장) */
export const ABILITY_IDS = ['stamina', 'dexterity', 'kindness'] as const;
export type AbilityId = (typeof ABILITY_IDS)[number];

export type AbilityLevels = Readonly<Record<AbilityId, number>>;

export const ABILITY_NAMES: Readonly<Record<AbilityId, string>> = {
  stamina: '체력',
  dexterity: '손재주',
  kindness: '다정함',
};

/** 격투기 선수로 시작한다. 힘은 세지만 손끝이 투박하고 사람을 대하는 것이 서툴다 */
export const STARTING_ABILITIES: AbilityLevels = { stamina: 5, dexterity: 1, kindness: 0 };
export const MAX_ABILITY = 10;

/** 처음보다 하나 오를 때마다 장사에 더해지는 것. 초기값이고 자동 플레이어로 맞춘다 */
export const ABILITY_EFFECTS = {
  /** 체력: 문을 더 오래 연다 */
  openMs: 5000,
  /** 손재주: 케이크 한 단계의 값이 오른다 */
  pricePerStep: 1,
  /** 다정함: 남은 하트 하나마다 팁을 더 받는다 */
  tipPerHeart: 0.4,
} as const;
