import type { Kitchen } from './kitchen';

// 저장 데이터가 이 id를 쓴다. 더하거나 빼거나 이름을 바꾸면 core/save.ts의 version도 올린다
export const UPGRADE_IDS = [
  'oven-speed',
  'second-oven',
  'third-plate',
  'burn-warning',
  'decor',
] as const;
export type UpgradeId = (typeof UPGRADE_IDS)[number];

/** 업그레이드마다 산 단계 수. 0이면 아직 안 샀다 */
export type UpgradeLevels = Readonly<Record<UpgradeId, number>>;

export interface UpgradeStep {
  readonly name: string;
  readonly description: string;
  readonly cost: number;
  /** 이 단계를 사면 가게가 이 값으로 바뀐다 (앞 단계에 더하는 게 아니라 덮어쓴다) */
  readonly effect: Partial<Kitchen>;
}

export const NO_UPGRADES: UpgradeLevels = {
  'oven-speed': 0,
  'second-oven': 0,
  'third-plate': 0,
  'burn-warning': 0,
  decor: 0,
};

/** 업그레이드마다 앞에서부터 차례로 산다. 가격과 효과는 초기값이고 해 보면서 조정한다 */
export const UPGRADES: Readonly<Record<UpgradeId, readonly UpgradeStep[]>> = {
  'oven-speed': [
    {
      name: '빠른 오븐',
      description: '굽는 시간 4초 → 3초',
      cost: 300,
      effect: { bakeMs: 3000 },
    },
    {
      name: '더 빠른 오븐',
      description: '굽는 시간 3초 → 2.5초',
      cost: 700,
      effect: { bakeMs: 2500 },
    },
  ],
  'second-oven': [
    {
      name: '두 번째 오븐',
      description: '시트를 두 개 같이 구워요',
      cost: 800,
      effect: { ovenCount: 2 },
    },
  ],
  'third-plate': [
    {
      name: '세 번째 접시',
      description: '케이크를 세 개까지 만들어 둬요',
      cost: 400,
      effect: { plateCount: 3 },
    },
  ],
  'burn-warning': [
    {
      name: '타이머 경고',
      description: '시트가 타기 전에 오븐이 깜빡여요',
      cost: 200,
      effect: { burnWarningMs: 2500 },
    },
  ],
  decor: [
    {
      name: '하트 화분',
      description: '손님이 조금 더 느긋해져요',
      cost: 500,
      effect: { msPerHeart: 7200 },
    },
    {
      name: '샹들리에',
      description: '손님이 훨씬 느긋해져요',
      cost: 1000,
      effect: { msPerHeart: 8400 },
    },
  ],
};
