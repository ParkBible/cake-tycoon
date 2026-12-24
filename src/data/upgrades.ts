import type { Kitchen } from './kitchen';

// 두 판의 저장 데이터가 이 id를 쓴다. 더하거나 빼거나 이름을 바꾸면
// core/save.ts와 core/alley/journeySave.ts의 version도 올린다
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

/** 상점에서 한 번에 사는 만큼 */
export interface ShopStep {
  readonly name: string;
  readonly description: string;
  /** 상점에서 이 줄을 누르면 새미가 하는 말 */
  readonly explanation: string;
  readonly cost: number;
}

export interface UpgradeStep extends ShopStep {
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

/** decor를 한 단계 살 때마다 가게에 하나씩 더 놓이는 것. 단계마다 하나씩 있어야 한다 */
export const DECORATIONS = ['heart-pot', 'chandelier'] as const;
export type Decoration = (typeof DECORATIONS)[number];

/** decor가 level 단계일 때 가게에 놓여 있는 것 */
export const decorationsAt = (level: number): readonly Decoration[] => DECORATIONS.slice(0, level);

/** 업그레이드마다 앞에서부터 차례로 산다. 가격과 효과는 초기값이고 해 보면서 조정한다 */
export const UPGRADES: Readonly<Record<UpgradeId, readonly UpgradeStep[]>> = {
  'oven-speed': [
    {
      name: '빠른 오븐',
      description: '굽는 시간 4초 → 3초',
      explanation:
        '오븐 앞에서 기다리는 시간이 제일 아깝잖아. 빨리 구워지면 손님도 덜 기다리고, 하트가 많이 남아서 팁도 늘어!',
      cost: 300,
      effect: { bakeMs: 3000 },
    },
    {
      name: '더 빠른 오븐',
      description: '굽는 시간 3초 → 2.5초',
      explanation: '여기서 더 빨라진대! 손님이 줄줄이 오는 날에는 이 잠깐이 정말 커.',
      cost: 700,
      effect: { bakeMs: 2500 },
    },
  ],
  'second-oven': [
    {
      name: '두 번째 오븐',
      description: '시트를 두 개 같이 구워요',
      explanation:
        '서로 다른 시트를 한꺼번에 구울 수 있어. 주문이 겹쳐도 한 명씩 기다리게 할 필요가 없지!',
      cost: 800,
      effect: { ovenCount: 2 },
    },
  ],
  'third-plate': [
    {
      name: '세 번째 접시',
      description: '케이크를 세 개까지 만들어 둬요',
      explanation:
        '접시가 꽉 차면 오븐에서 시트를 못 꺼내잖아. 접시가 하나 더 있으면 미리 구워 두기도 편해.',
      cost: 400,
      effect: { plateCount: 3 },
    },
  ],
  'burn-warning': [
    {
      name: '타이머 경고',
      description: '시트가 타기 전에 오븐이 깜빡여요',
      explanation:
        '5일차부터는 시트를 오븐에 오래 두면 타 버리거든. 타기 직전에 빨갛게 깜빡여서 알려 줄 거야.',
      cost: 200,
      effect: { burnWarningMs: 2500 },
    },
  ],
  decor: [
    {
      name: '하트 화분',
      description: '손님이 조금 더 느긋해져요',
      explanation: '예쁜 걸 보고 있으면 기다리는 것도 덜 지루한가 봐. 하트가 천천히 줄어들어.',
      cost: 500,
      effect: { msPerHeart: 7200 },
    },
    {
      name: '샹들리에',
      description: '손님이 훨씬 느긋해져요',
      explanation: '진짜 성에 온 것 같겠다! 다들 구경하느라 하트가 훨씬 천천히 줄어들 거야.',
      cost: 1000,
      effect: { msPerHeart: 8400 },
    },
  ],
};
