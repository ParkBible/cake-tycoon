import type { Visit } from '../troublemakers';

/**
 * 상구파가 가게로 찾아오는 때. 1일차부터 차례로.
 * 아침에 진 분풀이라서, 날마다 그날까지 골목에서 만난 사람만 온다. 두칠은 케이크를 안 먹는다. 3일차 저녁에 처음 먹는다
 */
export const SHOP_VISITS: readonly (readonly Visit[])[] = [
  [{ kind: 'runner', look: 'chan', atMs: 45_000 }],
  [
    { kind: 'scary', look: 'duchil', atMs: 30_000 },
    { kind: 'runner', look: 'chan', atMs: 65_000 },
  ],
  [
    { kind: 'scary', look: 'duchil', atMs: 25_000 },
    { kind: 'runner', look: 'chan', atMs: 32_000 },
    { kind: 'scary', look: 'duchil', atMs: 80_000 },
  ],
];
