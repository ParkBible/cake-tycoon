import type { ColorSwap } from '../sprite.ts';

// 맛은 색으로만 구별한다. 재료 버튼과 케이크가 같은 표를 써야 버튼에서 본 색 그대로 케이크에 올라간다

/** 바닐라로 그린 시트(바탕 V, 그늘 v)를 다른 맛으로 바꾸는 색 */
export const SHEET_COLORS = {
  choco: { V: 'D', v: 'd' },
  matcha: { V: 'F', v: 'f' },
} as const satisfies Record<string, ColorSwap>;

/** 생크림으로 그린 크림(바탕 C, 그늘 c)을 다른 맛으로 바꾸는 색 */
export const CREAM_COLORS = {
  choco: { C: 'Y', c: 'y' },
  strawberry: { C: 'p', c: 'O' },
} as const satisfies Record<string, ColorSwap>;
