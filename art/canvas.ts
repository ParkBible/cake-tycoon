import { TRANSPARENT } from './sprite.ts';

/**
 * 네모와 무늬로 그리는 도화지. 오븐이나 가게 벽처럼 커서 한 줄씩 글자로 적기 어려운 그림에 쓴다.
 * 결과는 손으로 적은 그림과 똑같은 글자 격자라, 둘을 섞어 써도 된다.
 */
export class PixelCanvas {
  readonly width: number;
  /** 맨 윗줄의 y. 0보다 작으면 이미 그려 둔 그림의 좌표를 그대로 두고 그 위로 더 그릴 수 있다 */
  private readonly top: number;
  private readonly cells: string[][];

  constructor(width: number, height: number, background: string = TRANSPARENT, top = 0) {
    this.width = width;
    this.top = top;
    this.cells = Array.from({ length: height }, () => Array<string>(width).fill(background));
  }

  rect(x: number, y: number, width: number, height: number, pixel: string): this {
    for (let row = y; row < y + height; row++) {
      for (let column = x; column < x + width; column++) this.set(column, row, pixel);
    }
    return this;
  }

  /** 네 귀퉁이에서 corner만큼 계단처럼 깎은 네모. 원본 픽셀을 남기므로 겹쳐 그려도 뒤가 보인다 */
  roundRect(
    x: number,
    y: number,
    width: number,
    height: number,
    pixel: string,
    corner: number,
  ): this {
    for (let row = 0; row < height; row++) {
      const fromEdge = Math.min(row, height - 1 - row);
      const inset = Math.max(0, corner - fromEdge);
      this.rect(x + inset, y + row, width - inset * 2, 1, pixel);
    }
    return this;
  }

  /** 위쪽이 반원으로 둥근 네모. 성에 있는 창과 문 모양이다 */
  arch(x: number, y: number, width: number, height: number, pixel: string): this {
    const radius = width / 2;
    for (let row = 0; row < height; row++) {
      const fromCenter = Math.max(0, radius - row - 0.5);
      const inset = Math.round(radius - Math.sqrt(radius ** 2 - fromCenter ** 2));
      this.rect(x + inset, y + row, width - inset * 2, 1, pixel);
    }
    return this;
  }

  /** 네모에 꽉 차는 동그라미. 가로세로가 다르면 달걀 모양이 된다 */
  ellipse(x: number, y: number, width: number, height: number, pixel: string): this {
    for (let row = 0; row < height; row++) {
      const fromCenter = ((row + 0.5) / height) * 2 - 1;
      const inset = Math.round((width / 2) * (1 - Math.sqrt(1 - fromCenter ** 2)));
      this.rect(x + inset, y + row, width - inset * 2, 1, pixel);
    }
    return this;
  }

  /** 글자 격자 그림을 얹는다. 투명한 칸은 뒤 그림을 그대로 둔다 */
  stamp(rows: readonly string[], x: number, y: number): this {
    rows.forEach((row, dy) => {
      [...row].forEach((pixel, dx) => {
        if (pixel !== TRANSPARENT) this.set(x + dx, y + dy, pixel);
      });
    });
    return this;
  }

  toRows(): string[] {
    return this.cells.map((row) => row.join(''));
  }

  private set(x: number, y: number, pixel: string): void {
    const row = this.cells[y - this.top];
    if (row === undefined || !(x in row)) {
      throw new Error(`도화지에 없는 칸에 그렸다: (${x}, ${y}) '${pixel}'`);
    }
    row[x] = pixel;
  }
}
