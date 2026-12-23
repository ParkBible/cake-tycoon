import { both, type Mask, type Point } from './mask.ts';
import {
  GROUND_SHADOW,
  LINE,
  SOFT_LINE,
  stepped,
  tone,
  type Material,
  type Tone,
} from './ramps.ts';
import { TRANSPARENT, type SpriteSource } from './sprite.ts';

/** 빛은 늘 왼쪽 위 앞에서 온다 */
const LIGHT = { x: -0.5, y: -0.66, z: 0.56 } as const;

/** 밝기를 네 단계로 끊는 자리. 바탕이 가장 넓고 빛과 짙은 그늘은 조금만 든다 */
const TONE_STARTS: readonly (readonly [number, Tone])[] = [
  [0.86, 4],
  [0.4, 3],
  [0.12, 2],
];

interface Volume {
  /** 가장자리가 둥글게 말리는 폭. 클수록 통통하다 */
  readonly round?: number;
  /** 전체를 밝게(+) 또는 어둡게(-) */
  readonly glow?: number;
}

interface Cel {
  readonly base?: Tone;
  readonly line?: Tone;
  readonly shade?: Mask;
  readonly light?: Mask;
}

const SMOOTH_PASSES = 2;

const NEIGHBOURS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

/**
 * 모양과 소재로 칠하는 도화지. 결과는 손으로 적은 그림과 같은 글자 격자다.
 * 부드러운 그라데이션 대신 소재마다 네 단계로 또렷하게 끊어 칠한다.
 */
export class Painter {
  readonly width: number;
  readonly height: number;
  private readonly cells: string[];

  constructor(width: number, height: number, background: string = TRANSPARENT) {
    this.width = width;
    this.height = height;
    this.cells = Array<string>(width * height).fill(background);
  }

  get(x: number, y: number): string {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return TRANSPARENT;
    return this.cells[y * this.width + x] ?? TRANSPARENT;
  }

  /** 도화지 밖은 잘라 낸다. 화면 끝에 걸친 나무나 구름을 그리기 쉽게 하려는 것 */
  set(x: number, y: number, pixel: string): this {
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) {
      this.cells[Math.floor(y) * this.width + Math.floor(x)] = pixel;
    }
    return this;
  }

  rect(left: number, top: number, width: number, height: number, pixel: string): this {
    for (let y = top; y < top + height; y++) {
      for (let x = left; x < left + width; x++) this.set(x, y, pixel);
    }
    return this;
  }

  fill(mask: Mask, pixel: string): this {
    return this.each(mask, (x, y) => this.set(x, y, pixel));
  }

  /** 이미 칠한 곳을 소재의 색 단계만 바꾼다. 드리운 그림자와 비치는 빛에 쓴다 */
  tint(mask: Mask, steps: number): this {
    return this.each(mask, (x, y) => this.set(x, y, stepped(this.get(x, y), steps)));
  }

  /** 모양 안에서 from으로 칠한 칸만 to로 바꾼다. 선과 그늘을 건드리지 않고 무늬를 넣을 때 쓴다 */
  recolor(mask: Mask, from: string, to: string): this {
    return this.each(mask, (x, y) => {
      if (this.get(x, y) === from) this.set(x, y, to);
    });
  }

  /** 통통한 덩어리로 칠하고, 겹친 자리에는 이웃 소재의 짙은 색으로 선을 남긴다 */
  volume(mask: Mask, material: Material, { round = 6, glow = 0 }: Volume = {}): this {
    const heights = this.heightsOf(mask, round);
    this.separate(mask);
    const tones = new Map<number, Tone>();
    this.each(mask, (x, y) => {
      const at = (dx: number, dy: number): number => heights.get(this.key(x + dx, y + dy)) ?? 0;
      const nx = (at(-1, 0) - at(1, 0)) / 2;
      const ny = (at(0, -1) - at(0, 1)) / 2;
      const light = (nx * LIGHT.x + ny * LIGHT.y + LIGHT.z) / Math.hypot(nx, ny, 1) + glow;
      const step = TONE_STARTS.find(([start]) => light >= start)?.[1] ?? 1;
      tones.set(this.key(x, y), step);
    });
    return this.each(mask, (x, y) => this.set(x, y, tone(material, this.settledTone(tones, x, y))));
  }

  /**
   * 사람을 칠하는 방식. 넓은 면은 한 색으로 두고, 그늘과 빛은 정해 준 자리에만 한 단계 준다.
   * 테두리는 검정 대신 그 소재의 가장 짙은 색이라 부드러워 보인다
   */
  cel(mask: Mask, material: Material, { base = 3, line = 0, shade, light }: Cel = {}): this {
    this.fill(mask, tone(material, base));
    if (shade) this.tint(both(mask, shade), -1);
    if (light) this.tint(both(mask, light), 1);
    return this.each(mask, (x, y) => {
      const isEdge = NEIGHBOURS.some(([dx, dy]) => !mask.has(x + dx, y + dy));
      if (isEdge) this.set(x, y, tone(material, line));
    });
  }

  /** 맨 바깥 칸만 그 소재의 가장 짙은 색으로 바꾼다. 안쪽 선은 옅고 바깥선만 짙어야 도트가 답답하지 않다 */
  silhouette(): this {
    const edges: Point[] = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.get(x, y) === TRANSPARENT) continue;
        // 도화지 아래쪽은 대화창이나 카운터에 가려 이어지는 것으로 본다
        const isEdge = NEIGHBOURS.some(
          ([dx, dy]) => y + dy < this.height && this.get(x + dx, y + dy) === TRANSPARENT,
        );
        if (isEdge) edges.push([x, y]);
      }
    }
    for (const [x, y] of edges) this.set(x, y, stepped(this.get(x, y), -4));
    return this;
  }

  /** 납작한 판. 왼쪽 위 모서리에 빛, 오른쪽 아래에 그늘을 한 줄씩 둔다 */
  slab(mask: Mask, material: Material, base: Tone = 3): this {
    this.separate(mask);
    return this.each(mask, (x, y) => {
      const isShaded = !mask.has(x + 1, y) || !mask.has(x, y + 1);
      const isLit = !mask.has(x - 1, y) || !mask.has(x, y - 1);
      const change = isShaded ? -1 : isLit ? 1 : 0;
      this.set(x, y, stepped(tone(material, base), change));
    });
  }

  /** 점을 잇는 1px 선. 안티앨리어싱 없이 찍는다 */
  stroke(pixel: string, ...points: readonly Point[]): this {
    points.slice(1).forEach(([toX, toY], index) => {
      const [fromX, fromY] = points[index] ?? [toX, toY];
      const steps = Math.max(1, Math.abs(toX - fromX), Math.abs(toY - fromY));
      for (let step = 0; step <= steps; step++) {
        const t = step / steps;
        this.set(
          Math.round(fromX + (toX - fromX) * t),
          Math.round(fromY + (toY - fromY) * t),
          pixel,
        );
      }
    });
    return this;
  }

  /** 글자 격자를 얹는다. 글자마다 어떤 픽셀인지 colors로 알려 준다. 없는 글자는 그대로 쓴다 */
  stamp(
    rows: readonly string[],
    left: number,
    top: number,
    colors: Readonly<Record<string, string>> = {},
  ): this {
    rows.forEach((row, dy) => {
      [...row].forEach((pixel, dx) => {
        if (pixel !== TRANSPARENT) this.set(left + dx, top + dy, colors[pixel] ?? pixel);
      });
    });
    return this;
  }

  draw(picture: Painter, left: number, top: number): this {
    for (let y = 0; y < picture.height; y++) {
      for (let x = 0; x < picture.width; x++) {
        const pixel = picture.get(x, y);
        if (pixel !== TRANSPARENT) this.set(left + x, top + y, pixel);
      }
    }
    return this;
  }

  /** 그림 전체의 바깥선. 빛을 받는 왼쪽 위는 옅게, 그늘진 오른쪽 아래는 짙게 */
  outline(): this {
    const edges: [number, number, string][] = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.get(x, y) !== TRANSPARENT) continue;
        const filled = NEIGHBOURS.filter(([dx, dy]) => this.get(x + dx, y + dy) !== TRANSPARENT);
        if (filled.length === 0) continue;
        const isLit = filled.every(([dx, dy]) => dx + dy > 0);
        edges.push([x, y, isLit ? SOFT_LINE : LINE]);
      }
    }
    for (const [x, y, pixel] of edges) this.set(x, y, pixel);
    return this;
  }

  /** 비어 있는 칸에만 발밑 그림자를 깐다. 바깥선을 두른 뒤에 부른다 */
  groundShadow(mask: Mask): this {
    return this.each(mask, (x, y) => {
      if (this.get(x, y) === TRANSPARENT) this.set(x, y, GROUND_SHADOW);
    });
  }

  crop(left: number, top: number, width: number, height: number): Painter {
    const cropped = new Painter(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) cropped.set(x, y, this.get(left + x, top + y));
    }
    return cropped;
  }

  toRows(): string[] {
    return Array.from({ length: this.height }, (_, y) =>
      this.cells.slice(y * this.width, (y + 1) * this.width).join(''),
    );
  }

  toSprite(name: string): SpriteSource {
    return { name, outline: false, rows: this.toRows() };
  }

  private each({ bounds, has }: Mask, visit: (x: number, y: number) => void): this {
    const right = Math.min(this.width, Math.ceil(bounds.right));
    const bottom = Math.min(this.height, Math.ceil(bounds.bottom));
    for (let y = Math.max(0, Math.floor(bounds.top)); y < bottom; y++) {
      for (let x = Math.max(0, Math.floor(bounds.left)); x < right; x++) {
        if (has(x, y)) visit(x, y);
      }
    }
    return this;
  }

  /** 새 모양이 덮는 자리 바로 바깥의 칠한 칸을 어둡게 해서, 앞뒤가 붙어 보이지 않게 한다 */
  private separate(mask: Mask): void {
    const edges = new Map<number, Point>();
    this.each(mask, (x, y) => {
      for (const [dx, dy] of NEIGHBOURS) {
        if (!mask.has(x + dx, y + dy)) edges.set(this.key(x + dx, y + dy), [x + dx, y + dy]);
      }
    });
    for (const [x, y] of edges.values()) this.set(x, y, stepped(this.get(x, y), -2));
  }

  /** 가장자리에서 안쪽으로 갈수록 높아지는 높이. 빛을 받는 방향을 여기서 구한다 */
  private heightsOf(mask: Mask, round: number): ReadonlyMap<number, number> {
    const inside = new Set<number>();
    this.each(mask, (x, y) => inside.add(this.key(x, y)));
    const reach = Math.ceil(round);
    // 도화지 밖으로 이어지는 모양은 끝이 아니라 계속되는 것으로 본다
    const isInside = (x: number, y: number): boolean =>
      x < 0 || y < 0 || x >= this.width || y >= this.height
        ? mask.has(x, y)
        : inside.has(this.key(x, y));
    let heights = new Map<number, number>();
    this.each(mask, (x, y) => {
      let nearest = round;
      for (let dy = -reach; dy <= reach; dy++) {
        for (let dx = -reach; dx <= reach; dx++) {
          const distance = Math.hypot(dx, dy);
          if (distance < nearest && !isInside(x + dx, y + dy)) nearest = distance;
        }
      }
      const t = 1 - nearest / round;
      heights.set(this.key(x, y), Math.sqrt(1 - t * t) * round);
    });
    // 가운데에 능선이 생기지 않게 고른다
    for (let pass = 0; pass < SMOOTH_PASSES; pass++) {
      const smoothed = new Map<number, number>();
      for (const [key, own] of heights) {
        const around = [key - 1, key + 1, key - this.width, key + this.width];
        const sum = around.reduce((total, near) => total + (heights.get(near) ?? 0), 0);
        smoothed.set(key, (own * 4 + sum) / 8);
      }
      heights = smoothed;
    }
    return heights;
  }

  private key(x: number, y: number): number {
    return y * this.width + x;
  }

  /** 혼자 튀는 칸은 둘레에 많은 단계를 따른다. 자잘한 점이 없어야 덩어리가 또렷하다 */
  private settledTone(tones: ReadonlyMap<number, Tone>, x: number, y: number): Tone {
    const own = tones.get(this.key(x, y)) ?? 3;
    const counts = new Map<Tone, number>();
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const near = tones.get(this.key(x + dx, y + dy));
        if (near !== undefined) counts.set(near, (counts.get(near) ?? 0) + 1);
      }
    }
    if ((counts.get(own) ?? 0) > 3) return own;
    return [...counts].reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0];
  }
}
