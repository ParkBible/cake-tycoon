import type { Rect } from '../src/ui/rect.ts';
import { ellipse, union, type Mask } from './mask.ts';
import type { Painter } from './painter.ts';
import { stepped, tone, type Material, type Tone } from './ramps.ts';

// 건물, 바닥, 나무처럼 배경에 되풀이해서 나오는 것을 그리는 붓.
// 빛은 왼쪽 위에서 온다. 튀어나온 판은 왼쪽 위가 밝고, 파인 곳은 거꾸로 왼쪽 위가 어둡다.

/** 자리마다 늘 같은 값이 나오는 0 이상 1 미만의 수. 돌이나 잎의 무늬를 흩뜨릴 때 쓴다 */
export function scatter(x: number, y: number, salt = 0): number {
  let hash = Math.imul(x + 101, 374761393) ^ Math.imul(y + 211, 668265263) ^ Math.imul(salt, 97);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32;
}

const shifted = (base: Tone, steps: -2 | -1 | 1): Tone => {
  const next = base + steps;
  if (next <= 0) return 0;
  return next === 1 ? 1 : next === 2 ? 2 : next === 3 ? 3 : 4;
};

function edged(
  p: Painter,
  { left, top, width, height }: Rect,
  face: string,
  [lit, shaded]: readonly [string, string],
): void {
  p.rect(left, top, width, height, face)
    .rect(left, top, width, 1, lit)
    .rect(left, top, 1, height, lit)
    .rect(left, top + height - 1, width, 1, shaded)
    .rect(left + width - 1, top, 1, height, shaded);
}

/** 앞으로 튀어나온 네모난 판. 창틀, 간판, 기둥처럼 두께가 있는 것 */
export function raised(p: Painter, rect: Rect, material: Material, base: Tone = 3): void {
  const colors = [tone(material, shifted(base, 1)), tone(material, shifted(base, -1))] as const;
  edged(p, rect, tone(material, base), colors);
}

/** 안으로 파인 네모난 자리. 문짝의 칸이나 벽의 나무판 */
export function sunken(p: Painter, rect: Rect, material: Material, base: Tone = 3): void {
  const colors = [tone(material, shifted(base, -1)), tone(material, shifted(base, 1))] as const;
  edged(p, rect, tone(material, base), colors);
}

/** 처마나 차양 밑에 드리운 그림자 */
export function castShadow(p: Painter, { left, top, width, height }: Rect, steps = -1): void {
  for (let y = top; y < top + height; y++) {
    for (let x = left; x < left + width; x++) p.set(x, y, stepped(p.get(x, y), steps));
  }
}

/** 물고기 비늘처럼 겹친 기와 한 장. 줄마다 반 장씩 어긋난다 */
const ROOF_TILE = ['......', 'l....d', '.l..d.', '..dd..'];

/** 모양 안을 기와로 덮는다. 왼쪽은 빛을 받아 밝고 오른쪽은 어둡다 */
export function drawRoofTiles(
  p: Painter,
  mask: Mask,
  material: Material,
  toneAt: (x: number, y: number) => Tone,
): void {
  const tileHeight = ROOF_TILE.length;
  const tileWidth = ROOF_TILE[0]?.length ?? 1;
  const { left, top, right, bottom } = mask.bounds;
  for (let y = Math.floor(top); y < bottom; y++) {
    const row = Math.floor((y - Math.floor(top)) / tileHeight);
    const line = ROOF_TILE[(y - Math.floor(top)) % tileHeight] ?? '';
    for (let x = Math.floor(left); x < right; x++) {
      if (!mask.has(x, y)) continue;
      const column = (((x + (row % 2) * 3) % tileWidth) + tileWidth) % tileWidth;
      const base = toneAt(x, y);
      p.set(x, y, tone(material, line[column] === '.' ? base : shifted(base, -1)));
    }
  }
}

/** 동글동글한 잎 덩어리. 왼쪽 위에는 밝은 잎, 오른쪽 아래에는 짙은 잎이 모인다 */
export function drawFoliage(
  p: Painter,
  clumps: readonly (readonly [x: number, y: number, radius: number])[],
  material: Material = 'leaf',
): void {
  const mask = union(...clumps.map(([x, y, r]) => ellipse(x, y, r, r * 0.92)));
  p.cel(mask, material, { base: 2, line: 1 });
  for (const [cx, cy, r] of clumps) {
    p.fill(ellipse(cx - r * 0.22, cy - r * 0.26, r * 0.66, r * 0.56), tone(material, 3));
  }
  const { left, top, right, bottom } = mask.bounds;
  for (let y = Math.floor(top) + 1; y < bottom - 1; y++) {
    for (let x = Math.floor(left) + 1; x < right - 1; x++) {
      const here = p.get(x, y);
      if (!mask.has(x, y) || here === tone(material, 1)) continue;
      const chance = scatter(x, y, 7);
      if (chance < 0.12) p.set(x, y, stepped(here, 1)).set(x + 1, y, stepped(p.get(x + 1, y), 1));
      else if (chance > 0.9) p.set(x, y, stepped(here, -1));
    }
  }
}

interface Paving {
  readonly left: number;
  readonly right: number;
  /** 줄이 바뀌는 높이. 앞으로 올수록 간격을 넓혀야 바닥이 눕는다 */
  readonly rows: readonly number[];
  readonly material: Material;
}

/** 크기가 조금씩 다른 돌을 어긋나게 깐 길 */
export function drawPaving(p: Painter, { left, right, rows, material }: Paving): void {
  const joint = tone(material, 2);
  rows.slice(1).forEach((bottom, row) => {
    const top = rows[row] ?? bottom;
    const height = bottom - top;
    p.rect(left, top, right - left, height, joint);
    let x = left - Math.floor(scatter(row, 3) * height * 2);
    for (let i = 0; x < right; i++) {
      const width = Math.round(height * (1.7 + scatter(i, row, 5) * 1.1)) + 4;
      drawPavingStone(p, { left: x, top, width: width - 1, height: height - 1 }, material, [
        i,
        row,
      ]);
      x += width;
    }
  });
}

function drawPavingStone(
  p: Painter,
  { left, top, width, height }: Rect,
  material: Material,
  [i, row]: readonly [number, number],
): void {
  const base: Tone = scatter(i, row, 11) < 0.3 ? 4 : 3;
  const right = left + width - 1;
  const bottom = top + height - 1;
  p.rect(left, top, width, height, tone(material, base));
  if (base === 3) p.rect(left + 1, top, width - 3, 1, tone(material, 4));
  if (scatter(i, row, 13) < 0.35) {
    const x = left + 2 + Math.floor(scatter(i, row, 17) * (width - 5));
    p.rect(x, bottom - 1, 2, 1, tone(material, shifted(base, -1)));
  }
  // 귀퉁이를 한 칸씩 깎아 닳은 돌처럼 보이게 한다
  for (const x of [left, right]) for (const y of [top, bottom]) p.set(x, y, tone(material, 2));
}

/** 유리에 비스듬히 비친 빛 두 줄기 */
export function drawGlint(p: Painter, { left, top, width, height }: Rect, x: number): void {
  for (let row = 0; row < height; row++) {
    for (const [start, thickness] of [
      [0, 3],
      [5, 1],
    ] as const) {
      for (let i = 0; i < thickness; i++) {
        const at = x + start + i - row;
        if (at >= left && at < left + width) p.set(at, top + row, stepped(p.get(at, top + row), 1));
      }
    }
  }
}

/** 밑이 평평하고 위가 몽글몽글한 구름. 아래쪽만 한 단계 어둡다 */
export function drawCloud(p: Painter, left: number, bottom: number, size: number): void {
  const puffs = union(
    ellipse(left + size * 0.5, bottom, size * 0.5, size * 0.4),
    ellipse(left + size * 1.1, bottom - size * 0.12, size * 0.62, size * 0.62),
    ellipse(left + size * 1.75, bottom, size * 0.5, size * 0.42),
    ellipse(left + size * 2.2, bottom, size * 0.4, size * 0.24),
  );
  const cloud: Mask = {
    bounds: { ...puffs.bounds, bottom },
    has: (x, y) => y < bottom && puffs.has(x, y),
  };
  p.fill(cloud, tone('silver', 4));
  p.fill(
    {
      bounds: cloud.bounds,
      has: (x, y) => cloud.has(x, y) && y >= bottom - Math.max(1, size * 0.14),
    },
    tone('sky', 3),
  );
}

/** 배경의 작은 장식을 글자 격자로 적을 때 쓰는 색 */
export const SCENE_COLORS = {
  c: tone('cream', 4),
  C: tone('cream', 3),
  d: tone('cream', 2),
  D: tone('cream', 1),
  p: tone('rose', 3),
  P: tone('rose', 2),
  o: tone('rose', 1),
  O: tone('berry', 1),
  w: tone('rose', 4),
  r: tone('red', 2),
  R: tone('red', 1),
  g: tone('gold', 3),
  G: tone('gold', 2),
  b: tone('gold', 1),
  B: tone('gold', 0),
  y: tone('gold', 4),
  k: tone('choco', 1),
  K: tone('choco', 0),
  h: tone('choco', 2),
  n: tone('caramel', 3),
  N: tone('caramel', 2),
  l: tone('leaf', 3),
  L: tone('leaf', 2),
  f: tone('leaf', 1),
  m: tone('sage', 3),
  M: tone('sage', 2),
  s: tone('silver', 3),
  S: tone('silver', 2),
  A: tone('silver', 1),
  u: tone('blueberry', 1),
  U: tone('blueberry', 2),
  t: tone('sky', 2),
} as const;
