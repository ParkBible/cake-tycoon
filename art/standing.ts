import { centeredOn } from './centered.ts';
import type { Mask, Point } from './mask.ts';
import type { Layer } from './mini.ts';
import { Painter } from './painter.ts';
import { tone, type Material } from './ramps.ts';
import type { SpriteSource } from './sprite.ts';

// 대화할 때만 나오는 큰 그림의 조각. 두 배로 키워 띄우고, 다리는 대화창에 가리므로 그리지 않는다.
// 작은 사람과 달리 눈동자, 속눈썹, 옷 주름까지 그리지만 넓은 면을 한 색으로 두는 것은 같다.

export const STANDING = { width: 80, height: 92, centerX: 40 } as const;
const CX = STANDING.centerX;

export const { shape, symmetric, pair, stroke, stampMirrored } = centeredOn(CX);

export function drawStanding(name: string, layers: readonly Layer[]): SpriteSource {
  const p = new Painter(STANDING.width, STANDING.height);
  for (const layer of layers) layer(p);
  return p.toSprite(name);
}

export const FACE_COLORS = {
  K: tone('choco', 0),
  r: tone('skin', 2),
  s: tone('skin', 1),
  q: tone('red', 1),
  Q: tone('red', 0),
  R: tone('red', 2),
  h: tone('berry', 3),
  H: tone('rose', 4),
  b: tone('berry', 2),
  c: tone('cream', 4),
  C: tone('cream', 2),
  t: tone('sky', 1),
  T: tone('sky', 2),
  w: tone('sky', 4),
} as const;

export const HEART = ['.h.h.', 'hHhhh', 'hhhhh', '.hhh.', '..h..'];
export const BOW = ['hh.hh', 'hbhbh', 'hh.hh'];

/** 볼 홍조. 볼에서 얼굴 밖으로 나가지 않는 폭이다 */
export const blush =
  (top: number): Layer =>
  (p) =>
    stampMirrored(p, ['.rrr.', 'rrrrr'], { apart: 10, top }, FACE_COLORS);

interface OpenEyes {
  readonly rows: readonly string[];
  readonly apart: number;
  readonly top: number;
  readonly iris: Material;
  /** 눈동자에 맺힌 빛의 자리 */
  readonly shine: Point;
}

/** K는 속눈썹, w는 흰자, P·D·M·L은 위에서 아래로 밝아지는 눈동자 */
export const openEyes =
  ({ rows, apart, top, iris, shine }: OpenEyes): Layer =>
  (p) => {
    stampMirrored(
      p,
      rows,
      { apart, top },
      {
        K: tone('choco', 0),
        P: tone(iris, 0),
        D: tone(iris, 1),
        M: tone(iris, 2),
        L: tone(iris, 3),
        w: tone('cream', 4),
      },
    );
    // 빛은 두 눈 모두 왼쪽 위에 맺혀야 해서, 뒤집어 찍은 다음에 따로 찍는다
    const width = rows[0]?.length ?? 0;
    const [dx, dy] = shine;
    for (const left of [CX - apart - width + dx, CX + apart + dx - 1]) {
      p.stamp(['WW.', 'WW.', '...', '..m'], left, top + dy, {
        W: tone('cream', 4),
        m: tone(iris, 4),
      });
    }
  };

/** 눈썹이나 감은 눈처럼 마주 보는 조각 */
export const facing =
  (rows: readonly string[], apart: number, top: number): Layer =>
  (p) =>
    stampMirrored(p, rows, { apart, top }, FACE_COLORS);

/** 얼굴 가운데에 놓는 입 */
export const mouth =
  (rows: readonly string[], top: number): Layer =>
  (p) =>
    void p.stamp(rows, CX - Math.floor((rows[0]?.length ?? 0) / 2), top, FACE_COLORS);

/** 목에 세로 줄무늬 환자복. shoulders는 오른쪽 윤곽 */
export const gown =
  (body: Mask, stripes: { readonly xs: readonly number[]; readonly top: number }): Layer =>
  (p) => {
    p.cel(body, 'cream', { base: 4, line: 1 });
    for (const x of stripes.xs) {
      for (const at of [x, -x - 2]) {
        for (let y = stripes.top; y < STANDING.height; y++) {
          for (const dx of [0, 1]) {
            if (p.get(CX + at + dx, y) === tone('cream', 4))
              p.set(CX + at + dx, y, tone('sage', 4));
          }
        }
      }
    }
    // 앞섶
    p.stroke(tone('cream', 1), [CX, stripes.top + 8], [CX, STANDING.height - 1]);
  };
