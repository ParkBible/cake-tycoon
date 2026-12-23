import { blob, flippedMask, strand, type Mask, type Point, type StrandPoint } from './mask.ts';
import type { Painter } from './painter.ts';
import type { Palette } from './sprite.ts';

// 사람은 앞을 보고 서 있어서 좌우가 거의 같다. 한쪽만 적고 가운데를 축으로 펼친다.
// 여기서 받는 점의 x는 모두 가운데에서 잰 거리다.

export interface Centered {
  /** 점들을 부드럽게 지나는 모양 */
  readonly shape: (...points: readonly Point[]) => Mask;
  /** 오른쪽 윤곽만 위에서 아래로 적으면 좌우가 같은 모양이 된다 */
  readonly symmetric: (...right: readonly Point[]) => Mask;
  /** 굵기가 변하는 붓질 한 번 */
  readonly strand: (...points: readonly StrandPoint[]) => Mask;
  readonly pair: (mask: Mask) => readonly [Mask, Mask];
  readonly stroke: (p: Painter, pixel: string, ...points: readonly Point[]) => void;
  /** 왼쪽 것만 적은 조각을 양쪽에 마주 보게 찍는다. apart는 가운데에서 조각 안쪽 끝까지 */
  readonly stampMirrored: (
    p: Painter,
    rows: readonly string[],
    place: { readonly apart: number; readonly top: number },
    colors: Palette,
  ) => void;
}

export function centeredOn(centerX: number): Centered {
  const moved = (points: readonly Point[]): Point[] => points.map(([x, y]) => [centerX + x, y]);
  const shape = (...points: readonly Point[]): Mask => blob(...moved(points));
  return {
    shape,
    symmetric: (...right) =>
      shape(...right, ...[...right].reverse().map(([x, y]): Point => [-x, y])),
    strand: (...points) => strand(...points.map(([x, y, r]): StrandPoint => [centerX + x, y, r])),
    pair: (mask) => [mask, flippedMask(mask, centerX)],
    stroke: (p, pixel, ...points) => void p.stroke(pixel, ...moved(points)),
    stampMirrored: (p, rows, { apart, top }, colors) => {
      const width = rows[0]?.length ?? 0;
      p.stamp(rows, centerX - apart - width, top, colors);
      p.stamp(
        rows.map((row) => [...row].reverse().join('')),
        centerX + apart,
        top,
        colors,
      );
    },
  };
}
