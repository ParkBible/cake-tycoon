import type { TeaService } from '../core/tea';

// 아침에 찻집에서 우려 온 차를 가게에서 얼음을 띄워 판다. 손님은 냉차라고 부른다.
// 초기값이고 자동 플레이어로 맞춘다 (tests/data/alley/balance.test.ts)

export const TEA_NAME = '냉차';

/** 차를 배운 날부터 가게에 더해지는 것. price는 아침에 차를 안 우린 날의 한 잔 값이다 */
export const TEA_SERVICE: TeaService = {
  price: 12,
  pourMs: 2400,
  readyLevel: 0.7,
  thirstyShare: 0.45,
  teaOnlyShare: 0.5,
};

/** 아침에 한 번에 맞춰 우린 잔마다 한 잔 값에 더 받는 돈 */
export const PRICE_PER_PERFECT_CUP = 3;

/** 냉차 소문을 듣고 손님이 더 온다. 손님이 오는 간격에 곱한다 */
export const TEA_ARRIVAL_SCALE = 0.9;
