// 모양 하나가 차지하는 칸. 곡선으로 실루엣을 잡고, 칸의 가운데가 안에 들면 칠한다.
// 안티앨리어싱이 없어서 도트가 흐려지지 않는다.

export type Point = readonly [x: number, y: number];

export interface Mask {
  /** 이 네모 밖에는 칠할 칸이 없다. right와 bottom은 들어가지 않는다 */
  readonly bounds: Bounds;
  readonly has: (x: number, y: number) => boolean;
}

interface Bounds {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export const ellipse = (cx: number, cy: number, rx: number, ry = rx): Mask => ({
  bounds: { left: cx - rx, top: cy - ry, right: cx + rx, bottom: cy + ry },
  has: (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1,
});

export const box = (
  left: number,
  top: number,
  width: number,
  height: number,
  corner = 0,
): Mask => ({
  bounds: { left, top, right: left + width, bottom: top + height },
  has: (x, y) => {
    const px = x + 0.5 - left;
    const py = y + 0.5 - top;
    if (px < 0 || py < 0 || px > width || py > height) return false;
    const dx = Math.max(0, corner - Math.min(px, width - px));
    const dy = Math.max(0, corner - Math.min(py, height - py));
    return dx * dx + dy * dy <= corner * corner;
  },
});

/** 위쪽이 반원으로 둥근 네모. 성에 있는 창과 문 모양이다 */
export const arch = (left: number, top: number, width: number, height: number): Mask => {
  const radius = width / 2;
  const curve = ellipse(left + radius, top + radius, radius);
  return {
    bounds: { left, top, right: left + width, bottom: top + height },
    has: (x, y) =>
      y < top + height && (y >= top + radius ? x >= left && x < left + width : curve.has(x, y)),
  };
};

/** 꼭짓점을 곧은 선으로 이은 모양 */
export function polygon(...points: readonly Point[]): Mask {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const bounds = {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
  const has = (x: number, y: number): boolean => {
    const px = x + 0.5;
    const py = y + 0.5;
    let isInside = false;
    points.forEach(([ax, ay], index) => {
      const [bx, by] = points[(index + points.length - 1) % points.length] ?? [ax, ay];
      if (ay > py !== by > py && px < ((bx - ax) * (py - ay)) / (by - ay) + ax) {
        isInside = !isInside;
      }
    });
    return isInside;
  };
  return { bounds, has };
}

/** 네 점 가운데 b와 c 사이를 부드럽게 잇는 곡선의 한 자리. t는 b에서 0, c에서 1 */
const curveAt = ([a, b, c, d]: readonly [number, number, number, number], t: number): number =>
  0.5 *
  (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3);

const CURVE_STEPS = 8;

/** 점들을 부드럽게 지나는 닫힌 곡선. 사람, 머리카락, 천처럼 둥근 실루엣에 쓴다 */
export function blob(...points: readonly Point[]): Mask {
  const at = (index: number): Point => points[(index + points.length) % points.length] ?? [0, 0];
  const curve = points.flatMap((_, index) => {
    const [a, b, c, d] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
    return Array.from({ length: CURVE_STEPS }, (_step, step): Point => {
      const t = step / CURVE_STEPS;
      const along = (axis: 0 | 1): number => curveAt([a[axis], b[axis], c[axis], d[axis]], t);
      return [along(0), along(1)];
    });
  });
  return polygon(...curve);
}

export type StrandPoint = readonly [x: number, y: number, radius: number];

/** 굵기가 변하는 붓질 한 번. 끝으로 갈수록 가늘어지는 머리카락 가닥이나 팔에 쓴다 */
export function brushstroke(...points: readonly StrandPoint[]): Mask {
  const at = (index: number) =>
    points[Math.min(points.length - 1, Math.max(0, index))] ?? ([0, 0, 0] as const);
  const discs = points.slice(1).flatMap((_, index) => {
    const [a, b, c, d] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
    const steps = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 2));
    return Array.from({ length: steps + 1 }, (_step, step) => {
      const t = step / steps;
      const along = (axis: 0 | 1 | 2): number => curveAt([a[axis], b[axis], c[axis], d[axis]], t);
      return [along(0), along(1), Math.max(0.5, along(2))] as const;
    });
  });
  return {
    bounds: {
      left: Math.min(...discs.map(([x, , r]) => x - r)),
      top: Math.min(...discs.map(([, y, r]) => y - r)),
      right: Math.max(...discs.map(([x, , r]) => x + r)),
      bottom: Math.max(...discs.map(([, y, r]) => y + r)),
    },
    has: (x, y) => discs.some(([cx, cy, r]) => Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r),
  };
}

export const union = (...masks: readonly Mask[]): Mask => ({
  bounds: {
    left: Math.min(...masks.map(({ bounds }) => bounds.left)),
    top: Math.min(...masks.map(({ bounds }) => bounds.top)),
    right: Math.max(...masks.map(({ bounds }) => bounds.right)),
    bottom: Math.max(...masks.map(({ bounds }) => bounds.bottom)),
  },
  has: (x, y) => masks.some((mask) => mask.has(x, y)),
});

export const both = (a: Mask, b: Mask): Mask => ({
  bounds: a.bounds,
  has: (x, y) => a.has(x, y) && b.has(x, y),
});

export const without = (a: Mask, b: Mask): Mask => ({
  bounds: a.bounds,
  has: (x, y) => a.has(x, y) && !b.has(x, y),
});

export const shifted = ({ bounds, has }: Mask, dx: number, dy: number): Mask => ({
  bounds: {
    left: bounds.left + dx,
    top: bounds.top + dy,
    right: bounds.right + dx,
    bottom: bounds.bottom + dy,
  },
  has: (x, y) => has(x - dx, y - dy),
});

/** centerX를 축으로 좌우를 뒤집은 모양 */
export const flippedMask = ({ bounds, has }: Mask, centerX: number): Mask => ({
  bounds: { ...bounds, left: 2 * centerX - bounds.right, right: 2 * centerX - bounds.left },
  has: (x, y) => has(2 * centerX - 1 - x, y),
});

/** 점들을 이은 선이 지나는 칸 */
export const cellsAlong = (points: readonly Point[]): Point[] =>
  points.slice(1).flatMap(([toX, toY], index) => {
    const [fromX, fromY] = points[index] ?? [toX, toY];
    const steps = Math.max(1, Math.abs(toX - fromX), Math.abs(toY - fromY));
    return Array.from({ length: Math.floor(steps) + 1 }, (_, step): Point => {
      const t = step / steps;
      return [Math.round(fromX + (toX - fromX) * t), Math.round(fromY + (toY - fromY) * t)];
    });
  });
