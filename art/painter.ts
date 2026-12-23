import { both, type Mask, type Point } from './mask.ts';
import { GROUND_SHADOW, stepped, tone, type Material, type Tone } from './ramps.ts';
import { TRANSPARENT, type SpriteSource } from './sprite.ts';

interface Cel {
  readonly base?: Tone;
  readonly line?: Tone;
  readonly shade?: Mask;
  readonly light?: Mask;
}

const TONES = [0, 1, 2, 3, 4] as const satisfies readonly Tone[];

const NEIGHBOURS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

/**
 * 모양과 소재로 칠하는 도화지. 결과는 손으로 적은 그림과 같은 글자 격자다.
 * 부드러운 그라데이션 대신 소재마다 다섯 단계로 또렷하게 끊어 칠한다.
 */
export class Painter {
  readonly width: number;
  readonly height: number;
  /** 맨 윗줄의 y. 이야기 배경은 가로 화면에서 보이는 첫 줄을 0으로 두어서, 세로 화면에만 보이는 위쪽이 음수다 */
  readonly top: number;
  private readonly cells: string[];

  constructor(width: number, height: number, background: string = TRANSPARENT, top = 0) {
    this.width = width;
    this.height = height;
    this.top = top;
    this.cells = Array<string>(width * height).fill(background);
  }

  get(x: number, y: number): string {
    if (x < 0 || y < this.top || x >= this.width || y >= this.bottom) return TRANSPARENT;
    return this.cells[this.key(x, y)] ?? TRANSPARENT;
  }

  /** 도화지 밖은 잘라 낸다. 화면 끝에 걸친 나무나 구름을 그리기 쉽게 하려는 것 */
  set(x: number, y: number, pixel: string): this {
    if (x >= 0 && y >= this.top && x < this.width && y < this.bottom) {
      this.cells[this.key(Math.floor(x), Math.floor(y))] = pixel;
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

  /** 명암은 그대로 두고 소재만 바꾼다. 다 깐 돌바닥에 다른 색 길을 낼 때 쓴다 */
  repaint(mask: Mask, from: Material, to: Material): this {
    const colors = new Map(TONES.map((step) => [tone(from, step), tone(to, step)]));
    return this.each(mask, (x, y) => {
      const next = colors.get(this.get(x, y));
      if (next !== undefined) this.set(x, y, next);
    });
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

  /** 비어 있는 칸에만 발밑 그림자를 깐다. 바깥선을 두른 뒤에 부른다 */
  groundShadow(mask: Mask): this {
    return this.each(mask, (x, y) => {
      if (this.get(x, y) === TRANSPARENT) this.set(x, y, GROUND_SHADOW);
    });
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
    const bottom = Math.min(this.bottom, Math.ceil(bounds.bottom));
    for (let y = Math.max(this.top, Math.floor(bounds.top)); y < bottom; y++) {
      for (let x = Math.max(0, Math.floor(bounds.left)); x < right; x++) {
        if (has(x, y)) visit(x, y);
      }
    }
    return this;
  }

  private get bottom(): number {
    return this.top + this.height;
  }

  private key(x: number, y: number): number {
    return (y - this.top) * this.width + x;
  }
}
