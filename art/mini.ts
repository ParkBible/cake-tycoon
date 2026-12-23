import { centeredOn } from './centered.ts';
import { box, ellipse } from './mask.ts';
import { Painter } from './painter.ts';
import { tone, type Material } from './ramps.ts';
import type { SpriteSource } from './sprite.ts';

// 게임 화면에 서 있는 작은 사람의 조각. 두 등신 남짓이고, 눈은 점, 색은 넓은 면에 하나씩만 쓴다.

/** 도화지에 얹는 조각 하나. 자세는 뒤에 있는 것부터 늘어놓은 조각 목록이다 */
export type Layer = (p: Painter) => void;

export interface MiniCanvas {
  readonly width: number;
  readonly height: number;
  readonly centerX: number;
  /** 발끝이 닿는 높이 */
  readonly groundY: number;
}

export function drawMini(
  name: string,
  { width, height }: MiniCanvas,
  layers: readonly Layer[],
): SpriteSource {
  const p = new Painter(width, height);
  for (const layer of layers) layer(p);
  return p.toSprite(name);
}

/** 조각들을 한데 묶어 아래로(+) 또는 위로(-) 옮긴다 */
export const lowered =
  (dy: number, ...layers: readonly Layer[]): Layer =>
  (p) => {
    const picture = new Painter(p.width, p.height);
    for (const layer of layers) layer(picture);
    p.draw(picture, 0, dy);
  };

export const MINI_COLORS = {
  K: tone('choco', 0),
  r: tone('skin', 2),
  s: tone('skin', 1),
  S: tone('skin', 3),
  q: tone('red', 1),
  R: tone('red', 2),
  h: tone('berry', 3),
  c: tone('cream', 4),
  C: tone('cream', 2),
  t: tone('sky', 1),
  T: tone('sky', 3),
  g: tone('gold', 3),
  G: tone('gold', 1),
} as const;

/** 글자 격자로 적은 작은 장식 */
export const stamped =
  (rows: readonly string[], left: number, top: number): Layer =>
  (p) =>
    void p.stamp(rows, left, top, MINI_COLORS);

/** 사람을 다 그린 뒤에 깐다. 빈 칸에만 칠해서 신발을 덮지 않는다 */
export const groundShadow =
  ({ centerX, groundY }: MiniCanvas, width: number): Layer =>
  (p) =>
    void p.groundShadow(ellipse(centerX + 1, groundY, width / 2, 2));

/** 짧은 다리와 앞코가 둥근 신발 */
export const feet =
  (
    { centerX, groundY }: MiniCanvas,
    { apart, height }: { readonly apart: number; readonly height: number },
    leg: Material,
    shoe: Material,
  ): Layer =>
  (p) => {
    const { pair } = centeredOn(centerX);
    const top = groundY - height;
    for (const mask of pair(box(centerX - apart - 5, top, 6, height)))
      p.cel(mask, leg, { line: 1 });
    for (const mask of pair(box(centerX - apart - 6, groundY - 4, 7, 4, 1.5))) p.cel(mask, shoe);
  };

/** 병원 침대의 이불과 발치. 머리맡은 병실 배경에 있다. 다리는 이불에 덮여 보이지 않는다 */
export const bedFoot =
  ({ centerX, groundY }: MiniCanvas, blanketTop: number): Layer =>
  (p) => {
    const left = centerX - 21;
    p.cel(box(left + 1, blanketTop, 40, groundY - 4 - blanketTop, 3), 'sky', { base: 2, line: 0 });
    p.cel(box(left + 1, blanketTop, 40, 5, 2), 'cream', { base: 4, line: 1 });
    for (const x of [left + 1, left + 37]) p.fill(box(x, groundY - 4, 4, 4), tone('silver', 1));
    p.cel(box(left, groundY - 9, 42, 6, 2), 'cream', { base: 4, line: 1 });
  };
