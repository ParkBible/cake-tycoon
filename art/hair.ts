import { centeredOn } from './centered.ts';
import { brushstroke, shifted, without, type Mask, type Point, type StrandPoint } from './mask.ts';
import type { Painter } from './painter.ts';
import { stepped, tone, type Material, type Tone } from './ramps.ts';

// 머리카락은 한 덩어리로 칠하지 않고 끝이 가늘어지는 가닥을 겹쳐서 그린다.
// 가닥마다 그늘과 옅은 선이 있어서, 색을 몇 개만 써도 머리카락으로 보인다.
// 새미처럼 긴 머리는 예외다. 가닥이 많으면 조각나 보여서, 뒷머리를 한 덩어리로 칠하고 결만 긋는다.

/** 빛이 왼쪽 위에서 오니 오른쪽 아래 가장자리에 생기는 그늘. depth는 그늘의 폭 */
export const shadeOf = (mask: Mask, depth = 1.6): Mask =>
  without(mask, shifted(mask, -depth, -depth / 2));

export interface Lock {
  readonly hair: Material;
  /** 뒤에 있는 가닥은 한 단계 어둡게 칠한다 */
  readonly base?: Tone;
  /** 앞으로 나온 가닥에만 가는 윤기를 넣는다 */
  readonly isShiny?: boolean;
  readonly shadeWidth?: number;
  /** 옆 머리와 나누는 선. 한 덩어리로 이어져 보이게 하려면 옅게 둔다 */
  readonly line?: Tone;
}

/** 머릿결 한 올이 지나는 점들 */
export type Hairline = readonly Point[];
/** 테두리 없이 얹는 가는 결. 가닥을 나누지 않고도 머리카락이 세밀해 보인다 */
export interface Comb {
  /** 한 단계 어두운 올 */
  readonly dark?: readonly Hairline[];
  /** 한 단계 밝은 올 */
  readonly light?: readonly Hairline[];
}

/** 정수리의 root에서 둥근 머리를 타고 tip까지 내려오는 결. from과 to로 그중 일부만 남긴다 */
export function overDome([rootX, rootY]: Point, [tipX, tipY]: Point, from = 0.3, to = 1): Hairline {
  const STEPS = 8;
  return Array.from({ length: STEPS + 1 }, (_, step): Point => {
    const angle = ((from + ((to - from) * step) / STEPS) * Math.PI) / 2;
    return [
      rootX + (tipX - rootX) * Math.sin(angle),
      rootY + (tipY - rootY) * (1 - Math.cos(angle)),
    ];
  });
}

export interface HairBrush {
  /** 이미 칠한 머리카락에만 결을 넣는다. 얼굴이나 옷, 짙은 선 위로 지나가도 그대로 둔다 */
  readonly comb: (p: Painter, hair: Material, lines: Comb) => void;
  /** 끝이 가늘어지는 머리카락 한 가닥 */
  readonly drawLock: (p: Painter, points: readonly StrandPoint[], look: Lock) => void;
  /** 오른쪽 가닥 하나를 적으면 왼쪽에도 놓는다. 그늘은 양쪽 모두 오른쪽 아래에 든다 */
  readonly drawLockPair: (p: Painter, points: readonly StrandPoint[], look: Lock) => void;
  /** 머리카락 사이의 결. 끝, 가운데, 정수리 쪽 점을 차례로 적고, 정수리로 갈수록 옅어진다 */
  readonly drawParting: (p: Painter, hair: Material, ...points: readonly Point[]) => void;
}

/** 점을 이은 선이 지나는 칸 */
const cellsAlong = (line: Hairline): Point[] =>
  line.slice(1).flatMap(([toX, toY], index) => {
    const [fromX, fromY] = line[index] ?? [toX, toY];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY))));
    return Array.from({ length: steps + 1 }, (_, step): Point => {
      const t = step / steps;
      return [Math.round(fromX + (toX - fromX) * t), Math.round(fromY + (toY - fromY) * t)];
    });
  });

/** 오른쪽 결만 적으면 왼쪽에도 놓는다 */
export const onBothSides = (...lines: readonly Hairline[]): readonly Hairline[] =>
  lines.flatMap((line) => [line, line.map(([x, y]): Point => [-x, y])]);

export function hairOn(centerX: number): HairBrush {
  const { stroke } = centeredOn(centerX);
  const drawLock: HairBrush['drawLock'] = (
    p,
    points,
    { hair, base = 3, isShiny = false, shadeWidth, line = 1 },
  ) => {
    const placed = points.map(([x, y, radius]): StrandPoint => [centerX + x, y, radius]);
    const mask = brushstroke(...placed);
    const shine = placed
      .slice(0, -1)
      .map(([x, y, radius]): StrandPoint => [x - radius * 0.35, y, radius * 0.22]);
    p.cel(mask, hair, {
      base,
      line,
      shade: shadeOf(mask, shadeWidth),
      ...(isShiny ? { light: brushstroke(...shine) } : {}),
    });
  };
  const comb: HairBrush['comb'] = (p, hair, { dark = [], light = [] }) => {
    const combable = new Set([tone(hair, 2), tone(hair, 3)]);
    for (const [lines, steps] of [
      [dark, -1],
      [light, 1],
    ] as const) {
      const before = lines.flatMap((line) =>
        cellsAlong(line.map(([x, y]): Point => [centerX + x, y])),
      );
      const combed = new Map(before.map(([x, y]) => [`${x},${y}`, [x, y, p.get(x, y)] as const]));
      for (const [x, y, pixel] of combed.values()) {
        if (combable.has(pixel)) p.set(x, y, stepped(pixel, steps));
      }
    }
  };
  return {
    comb,
    drawLock,
    drawLockPair: (p, points, look) => {
      drawLock(
        p,
        points.map(([x, y, radius]): StrandPoint => [-x, y, radius]),
        look,
      );
      drawLock(p, points, look);
    },
    drawParting: (p, hair, tip, middle, root) => {
      if (tip && middle) stroke(p, tone(hair, 1), tip, middle);
      if (middle && root) stroke(p, tone(hair, 2), middle, root);
    },
  };
}
