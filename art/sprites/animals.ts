import { BORI_POSES, type BoriPose } from '../../src/data/alley/cast.ts';
import { shadeOf } from '../hair.ts';
import { box, brushstroke, ellipse, polygon, union, type Mask } from '../mask.ts';
import {
  MINI_COLORS,
  drawMini,
  groundShadow,
  movedBy,
  stamped,
  type Layer,
  type MiniCanvas,
  type MiniLayers,
} from '../mini.ts';
import { tone } from '../ramps.ts';
import type { SpriteSource } from '../sprite.ts';

// 골목의 동물. 사람처럼 머리가 크고 몸이 작다. 모두 오른쪽을 본다.

// ── 보리: 귀가 접힌 누렁이. 목에 연두색 수건을 둘렀다 ──

const DOG: MiniCanvas = { width: 32, height: 28, centerX: 15, groundY: 26 };

const dogEar = (mask: Mask): Layer => {
  return (p) => void p.cel(mask, 'caramel', { base: 1, line: 0, shade: shadeOf(mask, 1) });
};
/** muzzle은 주둥이 아래에 놓는 입 모양 */
const dogHead =
  (muzzle: readonly string[]): Layer =>
  (p) => {
    dogEar(brushstroke([24, 5, 2], [27, 8, 2.2], [27.4, 11, 1.4]))(p);
    const skull = ellipse(19, 10, 8, 7);
    p.cel(skull, 'caramel', { line: 1, shade: shadeOf(skull, 1.4) });
    p.fill(union(ellipse(22.5, 13, 4.6, 3.4), box(20, 5, 2, 5)), tone('cream', 4));
    dogEar(brushstroke([13, 5, 2.2], [11, 9, 2.8], [11, 13, 1.8]))(p);
    p.stamp(['KK', 'cK', 'KK'], 16, 8, MINI_COLORS);
    p.stamp(['KK', 'cK', 'KK'], 23, 8, MINI_COLORS);
    p.stamp(['KK.', 'KK.'], 21, 11, { K: tone('amber', 0) });
    p.stamp(muzzle, 19, 13, MINI_COLORS);
    p.set(15, 12, tone('skin', 2)).set(26, 12, tone('skin', 2));
  };
const CLOSED_MUZZLE = ['..K...', 'K.K.K.', '.K.K..'];
const BARKING_MUZZLE = ['K.K.K.', '.KRK..', '.RRR..', '..R...'];

const SCARF: Layer = (p) => {
  p.cel(brushstroke([12, 16.6, 1.6], [17, 18, 1.8], [22, 17, 1.6]), 'sage', { base: 2, line: 1 });
  p.stamp(['gg', 'Gg'], 17, 18, MINI_COLORS);
};
const paw = (x: number, y: number): Layer => {
  return (p) => void p.cel(box(x, y, 5, 26 - y, 1.4), 'cream', { base: 4, line: 1 });
};
const TAIL_UP: Layer = (p) => {
  p.cel(brushstroke([6, 17, 2], [3, 13, 2.2], [5, 9, 1.4]), 'caramel', { line: 1 });
};

/** 앉아 있을 때의 꼬리. 바닥에 내려놓거나, 반가워서 치켜든다 */
const TAIL_RESTING = brushstroke([7, 24, 1.8], [3, 23, 1.8], [1.6, 19, 1.2]);
const TAIL_WAGGING = brushstroke([7, 22, 1.8], [4, 18, 2], [6, 13.4, 1.3]);
const sitting = (tail: Mask): readonly Layer[] => [
  (p) => void p.cel(tail, 'caramel', { line: 1 }),
  (p) => {
    const back = ellipse(12, 20, 7, 6);
    p.cel(back, 'caramel', { line: 1, shade: shadeOf(back, 1.4) });
    p.fill(ellipse(16.5, 20, 3, 4), tone('cream', 4));
  },
  paw(13, 20),
  paw(18, 20),
  paw(7, 23),
];
/** stride는 앞뒤로 벌린 다리의 폭 */
const walking = (stride: number): readonly Layer[] => [
  paw(4 + stride, 19),
  paw(17 - stride, 19),
  TAIL_UP,
  (p) => {
    const body = brushstroke([9, 18, 4.6], [17, 18, 4.8]);
    p.cel(body, 'caramel', { line: 1, shade: shadeOf(body, 1.4) });
  },
  paw(7 - stride, 20),
  paw(16 + stride, 20),
];

const BORI: Readonly<Record<BoriPose, readonly Layer[]>> = {
  sit: [...sitting(TAIL_RESTING), SCARF, dogHead(CLOSED_MUZZLE)],
  wag: [...sitting(TAIL_WAGGING), SCARF, dogHead(CLOSED_MUZZLE)],
  bark: [...sitting(TAIL_RESTING), movedBy(0, -1, SCARF, dogHead(BARKING_MUZZLE))],
  'walk-1': [...walking(2), SCARF, dogHead(CLOSED_MUZZLE)],
  'walk-2': [movedBy(0, -1, ...walking(0), SCARF, dogHead(CLOSED_MUZZLE))],
};

// ── 새끼 고양이. 가로등 위에서 웅크린다 ──

const CAT: MiniCanvas = { width: 20, height: 18, centerX: 10, groundY: 17 };
const KITTEN: readonly Layer[] = [
  (p) => void p.cel(brushstroke([5, 14, 1.4], [2, 12, 1.4], [2.6, 8.6, 1]), 'silver', { line: 1 }),
  (p) => {
    const body = ellipse(9, 13, 5.4, 4);
    p.cel(body, 'silver', { line: 1, shade: shadeOf(body, 1) });
    p.stamp(['x.x', 'x.x'], 5, 10, { x: tone('silver', 1) });
  },
  (p) => {
    for (const x of [10, 13.4]) p.cel(ellipse(x, 16, 2, 1.4), 'cream', { base: 4, line: 1 });
    for (const [tip, left, right] of [
      [7, 6, 11],
      [16.6, 12, 17.6],
    ] as const) {
      p.cel(polygon([tip, 0.6], [right, 5], [left, 6]), 'silver', { line: 1 });
    }
    const head = ellipse(11.8, 7.4, 6, 4.8);
    p.cel(head, 'silver', { line: 1, shade: shadeOf(head, 1) });
    p.stamp(['x.x.x'], 10, 3, { x: tone('silver', 1) });
    p.fill(ellipse(13, 9.4, 3, 2), tone('cream', 4));
  },
  stamped(['KK...KK', 'cK...cK', 'KK.h.KK'], 9, 6),
];

const drawBori = (pose: BoriPose): SpriteSource => {
  const layers: MiniLayers = { body: BORI[pose], around: [groundShadow(DOG, 22)] };
  return drawMini(`bori-${pose}`, DOG, layers);
};

export const ANIMALS: readonly SpriteSource[] = [
  ...BORI_POSES.map(drawBori),
  drawMini('kitten', CAT, { body: KITTEN }),
];
