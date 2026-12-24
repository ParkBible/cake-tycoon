import { centeredOn } from './centered.ts';
import { box, type Mask, type Point, type StrandPoint } from './mask.ts';
import { hairOn, shadeOf } from './hair.ts';
import type { Layer } from './mini.ts';
import { Painter } from './painter.ts';
import { tone, type Material } from './ramps.ts';
import type { SpriteSource } from './sprite.ts';

// 대화할 때만 나오는 큰 그림의 조각. 두 배로 키워 띄우고, 다리는 대화창에 가리므로 그리지 않는다.
// 도트가 굵어서 칸 수가 적다. 그 안에서 눈을 크게 두고, 머리카락은 가닥으로 나누고, 옷에는 깃과 소맷단과 주름을 넣는다.

export const STANDING = { width: 80, height: 92, centerX: 40 } as const;
const CX = STANDING.centerX;

export const { shape, symmetric, strand, pair, stroke, stampMirrored } = centeredOn(CX);
export const { drawLock, drawLockPair, drawParting } = hairOn(CX);

export function drawStanding(name: string, layers: readonly Layer[]): SpriteSource {
  const p = new Painter(STANDING.width, STANDING.height);
  for (const layer of layers) layer(p);
  return p.silhouette().toSprite(name);
}

// ── 얼굴 ──

export const FACE_COLORS = {
  K: tone('amber', 0),
  r: tone('skin', 2),
  q: tone('red', 1),
  Q: tone('red', 0),
  R: tone('red', 2),
  T: tone('red', 3),
  h: tone('berry', 3),
  H: tone('rose', 4),
  b: tone('berry', 2),
  c: tone('cream', 4),
  t: tone('sky', 1),
  u: tone('sky', 2),
  w: tone('sky', 4),
} as const;

export const HEART_PIN = ['.bb.bb.', 'bHhbhhb', 'bhhhhhb', '.bhhhb.', '..bhb..', '...b...'];
export const HEART_PIN_COLORS = {
  h: tone('rose', 2),
  H: tone('rose', 4),
  b: tone('rose', 0),
} as const;
export const HEART = ['.h.h.', 'hHhhh', 'hhhhh', '.hhh.', '..h..'];
export const RIBBON = ['hh...hh', 'hHh.hHh', 'hhhbhhh', '.hbbbh.', '.hb.bh.', 'hh...hh'];

/** 볼 홍조. apart는 가운데에서 홍조 안쪽 끝까지 */
export const blush =
  (apart: number, top: number): Layer =>
  (p) =>
    stampMirrored(p, ['.rrr.', 'rrrr.'], { apart, top }, FACE_COLORS);

interface OpenEyes {
  readonly rows: readonly string[];
  readonly apart: number;
  readonly top: number;
  readonly iris: Material;
  /** 왼쪽 눈의 눈동자에 맺힌 빛의 자리 */
  readonly shine: Point;
}

/** K는 속눈썹, w는 흰자, P·m·l·L은 위에서 아래로 밝아지는 눈동자 */
export const openEyes =
  ({ rows, apart, top, iris, shine: [shineX, shineY] }: OpenEyes): Layer =>
  (p) => {
    stampMirrored(
      p,
      rows,
      { apart, top },
      {
        K: tone('amber', 0),
        P: tone(iris, 1),
        m: tone(iris, 2),
        l: tone(iris, 3),
        L: tone(iris, 4),
        w: tone('cream', 4),
      },
    );
    // 빛은 두 눈 모두 왼쪽 위에 맺혀야 해서, 뒤집어 찍은 다음에 따로 찍는다
    const width = rows[0]?.length ?? 0;
    const lit = { W: tone('cream', 4), l: tone(iris, 4) };
    for (const left of [CX - apart - width + shineX, CX + apart + width - shineX - 3]) {
      p.stamp(['WW..', 'WW..', '....', '...l'], left, top + shineY, lit);
    }
  };

/** 눈썹이나 감은 눈처럼 마주 보는 조각 */
export const facing =
  (rows: readonly string[], apart: number, top: number): Layer =>
  (p) =>
    stampMirrored(p, rows, { apart, top }, FACE_COLORS);

/** 깜짝 놀라 동그래진 눈 */
export const WIDE_EYES = facing(
  [
    '..KKKKK..',
    '.KcccccK.',
    'KcccccccK',
    'KccKKcccK',
    'KccKKcccK',
    'KcccccccK',
    '.KcccccK.',
    '..KKKKK..',
  ],
  3,
  30,
);
/** 관자놀이에 맺힌 식은땀 */
export const SWEAT = facing(['..t..', '.twt.', 'twuut', 'tuuut', '.ttt.'], 16, 22);
/** 활짝 웃느라 감긴 눈 */
export const SMILING_EYES = facing(['..KKKKK..', '.KKKKKKK.', 'KK.....KK', 'K.......K'], 4, 33);

/** 얼굴 가운데에 놓는 입 */
export const mouth =
  (rows: readonly string[], top: number): Layer =>
  (p) =>
    void p.stamp(rows, CX - Math.floor((rows[0]?.length ?? 0) / 2), top, FACE_COLORS);

// ── 옷 ──

const CLOTH = tone('cream', 4);
const STRIPE = tone('sage', 4);

interface Gown {
  readonly body: Mask;
  /** 가운데에서 오른쪽 줄까지의 거리. 왼쪽에도 같은 줄이 생긴다 */
  readonly stripeXs: readonly number[];
  /** 오른쪽 어깨에서 내려오는 소매 */
  readonly sleeve: readonly StrandPoint[];
}

/** 세로 줄무늬 환자복. 소매를 몸통과 따로 그려야 팔이 보인다 */
export const gown =
  ({ body, stripeXs, sleeve }: Gown): Layer =>
  (p) => {
    p.cel(body, 'cream', { base: 4, line: 2, shade: shadeOf(body, 3) });
    for (const x of stripeXs.flatMap((right) => [CX + right, CX - right - 2])) {
      p.recolor(box(x, 0, 2, STANDING.height), CLOTH, STRIPE);
    }
    for (const side of [-1, 1]) {
      const mask = strand(...sleeve.map(([x, y, r]): StrandPoint => [x * side, y, r]));
      p.cel(mask, 'cream', { base: 4, line: 1, shade: shadeOf(mask, 2) });
      // 줄무늬가 팔을 따라 내려간다
      const stripe = strand(...sleeve.map(([x, y]): StrandPoint => [x * side, y, 1]));
      p.recolor(stripe, CLOTH, STRIPE);
    }
  };
