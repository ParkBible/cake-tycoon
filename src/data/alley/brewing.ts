import type { TeaDrinkerId } from './rooms';

// 찻집에서 차를 우리는 놀이. 찻물은 점점 진해지고, 손님이 말한 빛깔이 됐을 때 눌러서 찻잎을 건진다

/** 찻물 빛깔이 바뀌는 때. 앞에서부터 옅은 차례이고, 다 우러난 것을 1로 본다. 마지막 빛깔은 너무 우려서 쓰다 */
export const TEA_SHADE_ENDS = [0.14, 0.28, 0.46, 0.64, 0.74, 0.92, 1] as const;

/** 손님이 바라는 진하기. 숫자는 몇 번째 빛깔인지이고 0부터 센다 */
export const BREW_WISHES = { light: 2, medium: 3, strong: 5 } as const;
export type BrewWish = keyof typeof BREW_WISHES;

export interface BrewCup {
  readonly wish: BrewWish;
  readonly from: TeaDrinkerId;
  readonly order: string;
}

export interface BrewRules {
  /** 맹물에서 다 우러날 때까지 걸리는 시간 */
  readonly steepMs: number;
  readonly cups: readonly BrewCup[];
}

/** 건진 차가 어땠는지 보여 주는 시간. 잘 건졌으면 손님이 이동안 한 모금 마시고, 다음 잔을 기다린다 */
export const VERDICT_MS = 900;
/** 이만큼 애쓰면 못 맞춰도 남은 잔까지 낸 것으로 친다. 때를 못 맞춰서 갇히는 사람이 없어야 한다 */
export const BREW_LIMIT_MS = 20_000;

const forAuntie = (wish: BrewWish, order: string): BrewCup => ({ wish, from: 'auntie', order });
const forYouth = (wish: BrewWish, order: string): BrewCup => ({ wish, from: 'youth', order });
const forGrandpa = (wish: BrewWish, order: string): BrewCup => ({
  wish,
  from: 'tea-grandpa',
  order,
});

/** 우릴 때마다 조금씩 빨라진다. 첫 번째부터 차례로이고, 다 해 보면 마지막 것을 되풀이한다 */
export const BREW_GAMES: readonly [BrewRules, ...BrewRules[]] = [
  {
    steepMs: 5200,
    cups: [
      forAuntie('light', '나는 연하게요!'),
      forYouth('medium', '저는 보통으로요.'),
      forGrandpa('strong', '나는 아주 진하게.'),
    ],
  },
  {
    steepMs: 4600,
    cups: [
      forGrandpa('strong', '늘 마시던 대로 진하게.'),
      forAuntie('light', '연하게, 많이!'),
      forYouth('medium', '보통이요, 보통.'),
    ],
  },
  {
    steepMs: 4000,
    cups: [
      forYouth('strong', '오늘은 진하게요!'),
      forAuntie('medium', '오늘은 보통으로 해 볼까?'),
      forGrandpa('light', '나는 연하게. 속이 쓰려서.'),
    ],
  },
];
