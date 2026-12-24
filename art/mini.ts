import { centeredOn } from './centered.ts';
import { box, ellipse } from './mask.ts';
import { Painter } from './painter.ts';
import { tone, type Material } from './ramps.ts';
import type { SpriteSource } from './sprite.ts';

// 게임 화면에 서 있는 작은 사람의 조각. 두 등신 남짓이다.
// 작아도 속눈썹과 눈빛, 머리카락 가닥, 옷깃과 소맷단은 한두 칸씩 꼭 넣는다. 빼면 빈 인형처럼 보인다.

/** 도화지에 얹는 조각 하나. 자세는 뒤에 있는 것부터 늘어놓은 조각 목록이다 */
export type Layer = (p: Painter) => void;

export interface MiniCanvas {
  readonly width: number;
  readonly height: number;
  readonly centerX: number;
  /** 발끝이 닿는 높이 */
  readonly groundY: number;
}

export interface MiniLayers {
  /** 뒤에 있는 것부터 */
  readonly body: readonly Layer[];
  /** 바깥선을 두른 뒤에 얹는 것. 발밑 그림자처럼 사람이 아닌 것 */
  readonly around?: readonly Layer[];
}

export function drawMini(
  name: string,
  { width, height }: MiniCanvas,
  { body, around = [] }: MiniLayers,
): SpriteSource {
  const p = new Painter(width, height);
  for (const layer of body) layer(p);
  p.silhouette();
  for (const layer of around) layer(p);
  return p.toSprite(name);
}

/** 크기가 다른 도화지에 그리던 조각들을 옮겨 붙인다 */
export const pasted =
  (
    { width, height }: Pick<MiniCanvas, 'width' | 'height'>,
    dx: number,
    dy: number,
    ...layers: readonly Layer[]
  ): Layer =>
  (p) => {
    const picture = new Painter(width, height);
    for (const layer of layers) layer(picture);
    p.draw(picture, dx, dy);
  };
/** 조각들을 한데 묶어 옮긴다 */
export const movedBy =
  (dx: number, dy: number, ...layers: readonly Layer[]): Layer =>
  (p) =>
    pasted(p, dx, dy, ...layers)(p);
export const lowered = (dy: number, ...layers: readonly Layer[]): Layer =>
  movedBy(0, dy, ...layers);

export const MINI_COLORS = {
  K: tone('amber', 0),
  P: tone('amber', 1),
  m: tone('amber', 2),
  l: tone('amber', 3),
  r: tone('skin', 2),
  S: tone('skin', 3),
  q: tone('red', 1),
  R: tone('red', 2),
  h: tone('berry', 3),
  b: tone('berry', 2),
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

interface MiniEyes {
  /** 왼쪽 눈. 빛은 shineX 칸에 두 눈 모두 왼쪽으로 맺힌다 */
  readonly rows: readonly string[];
  readonly apart: number;
  readonly top: number;
  /** 빛이 맺히지 않는 감은 눈이면 적지 않는다 */
  readonly shine?: { readonly left: number; readonly right: number; readonly y: number };
}

/** 속눈썹이 있는 작은 눈 한 쌍 */
export const miniEyes =
  ({ centerX }: MiniCanvas, { rows, apart, top, shine }: MiniEyes): Layer =>
  (p) => {
    centeredOn(centerX).stampMirrored(p, rows, { apart, top }, MINI_COLORS);
    if (!shine) return;
    for (const x of [shine.left, shine.right]) p.set(centerX + x, top + shine.y, tone('cream', 4));
  };

/** 사람을 다 그린 뒤에 깐다. 빈 칸에만 칠해서 신발을 덮지 않는다 */
export const groundShadow =
  ({ centerX, groundY }: MiniCanvas, width: number): Layer =>
  (p) =>
    void p.groundShadow(ellipse(centerX + 1, groundY, width / 2, 2));

/** 짧은 다리와 앞코가 둥근 신발. 앞코에 빛을 한 칸 찍는다 */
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
    for (const mask of pair(box(centerX - apart - 6, groundY - 4, 7, 4, 1.5))) {
      p.cel(mask, shoe, { line: 1, base: 2 });
    }
    for (const x of [-apart - 4, apart + 1]) p.set(centerX + x, groundY - 3, tone(shoe, 4));
  };

/** 병원 침대의 이불과 발치. 머리맡은 병실 배경에 있다. 다리는 이불에 덮여 보이지 않는다 */
export const bedFoot =
  ({ centerX, groundY }: MiniCanvas, blanketTop: number): Layer =>
  (p) => {
    const left = centerX - 21;
    const blanketBottom = groundY - 7;
    p.cel(box(left + 1, blanketTop, 40, blanketBottom - blanketTop, 3), 'sky', { line: 1 });
    for (let x = left + 6; x < left + 38; x += 8) {
      for (let y = blanketTop + 7; y < blanketBottom - 2; y += 5) {
        p.stamp(['h.h', 'hhh', '.h.'], x, y, { h: tone('sky', 4) });
      }
    }
    p.cel(box(left + 1, blanketTop, 40, 5, 2), 'cream', { base: 4, line: 2 });
    for (const x of [left + 1, left + 37]) p.fill(box(x, groundY - 4, 4, 4), tone('silver', 1));
    p.cel(box(left, groundY - 9, 42, 6, 2), 'cream', { base: 4, line: 1 });
    p.fill(box(left + 2, groundY - 5, 38, 1), tone('cream', 2));
  };
