import { tone } from '../ramps.ts';
import type { ColorSwap } from '../sprite.ts';

// 맛은 색으로만 구별한다. 재료 버튼과 케이크가 같은 표를 써야 버튼에서 본 색 그대로 케이크에 올라간다

/** 시트의 빛 W, 바탕 V, 그늘 v, 짙은 그늘 x */
export const SHEET_COLORS = {
  vanilla: { W: tone('gold', 4), V: tone('gold', 3), v: tone('gold', 2), x: tone('gold', 1) },
  choco: { W: tone('choco', 3), V: tone('choco', 2), v: tone('choco', 1), x: tone('choco', 0) },
  matcha: { W: tone('leaf', 3), V: tone('leaf', 2), v: tone('leaf', 1), x: tone('leaf', 0) },
  /** 오븐에서 타 버린 것. 어떤 시트였는지 알 수 없게 새까맣다 */
  burnt: { W: tone('choco', 1), V: tone('choco', 0), v: tone('night', 1), x: tone('night', 0) },
} as const satisfies Record<string, ColorSwap>;

/** 크림의 빛 E, 바탕 C, 그늘 c */
export const CREAM_COLORS = {
  fresh: { E: tone('cream', 4), C: tone('cream', 4), c: tone('cream', 2) },
  choco: { E: tone('caramel', 3), C: tone('caramel', 2), c: tone('caramel', 1) },
  strawberry: { E: tone('rose', 3), C: tone('rose', 2), c: tone('rose', 1) },
} as const satisfies Record<string, ColorSwap>;

export const TOPPING_COLORS = {
  /** 반짝이는 점 P, 바탕 R, 그늘 r, 씨 S, 꼭지 F와 f */
  strawberry: {
    P: tone('red', 4),
    R: tone('red', 2),
    r: tone('red', 1),
    S: tone('gold', 4),
    F: tone('leaf', 2),
    f: tone('leaf', 1),
  },
  /** 반짝이는 점 P, 바탕 q, 그늘 x, 꼭지 f */
  cherry: { P: tone('red', 4), q: tone('red', 1), x: tone('red', 0), f: tone('leaf', 1) },
  /** 윤기 U, 바탕 u, 그늘 n */
  blueberry: { U: tone('blueberry', 3), u: tone('blueberry', 1), n: tone('blueberry', 0) },
} as const satisfies Record<string, ColorSwap>;
