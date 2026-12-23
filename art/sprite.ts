// 글자 격자로 적은 픽셀 그림을 RGBA 픽셀로 바꾼다.
// 이 폴더의 파일은 Node가 바로 읽으므로 타입만 지우면 돌아가는 문법만 쓰고, import에 .ts를 붙인다.

/** 투명 픽셀을 나타내는 글자 */
export const TRANSPARENT = '.';

/** 글자 하나 → 색('#rrggbb'). 비치는 색은 '#rrggbbaa' */
export type Palette = Readonly<Record<string, string>>;

export interface SpriteSource {
  readonly name: string;
  /** true면 그림 바깥쪽에 1px 테두리를 자동으로 두른다. 그래서 가장자리 한 줄은 비워 둬야 한다 */
  readonly outline: boolean;
  readonly rows: readonly string[];
}

/** 테두리를 두르는 그림. 게임에 놓이는 물건과 사람은 모두 이것으로 만든다 */
export function outlined(name: string, rows: readonly string[]): SpriteSource {
  return { name, outline: true, rows };
}

export interface Raster {
  readonly width: number;
  readonly height: number;
  readonly rgba: Uint8Array;
}

/** '#rrggbb'나, 바닥 그림자처럼 비치는 색을 적은 '#rrggbbaa' */
function hexToRgba(hex: string): readonly number[] {
  const [red = 0, green = 0, blue = 0, alpha = 255] = (hex.slice(1).match(/../g) ?? []).map(
    (part) => Number.parseInt(part, 16),
  );
  return [red, green, blue, alpha];
}

/** 줄 길이, 모르는 글자, 테두리 자리를 검사한다. 문제가 있으면 무엇이 틀렸는지 적어서 던진다 */
export function validateSprite(sprite: SpriteSource, palette: Palette): void {
  const width = sprite.rows[0]?.length ?? 0;
  if (width === 0) throw new Error(`${sprite.name}: 빈 그림`);

  sprite.rows.forEach((row, y) => {
    if (row.length !== width) {
      throw new Error(`${sprite.name}: ${y}번째 줄 길이 ${row.length} ≠ ${width}`);
    }
    [...row].forEach((pixel, x) => {
      if (pixel !== TRANSPARENT && !(pixel in palette)) {
        throw new Error(`${sprite.name}: (${x}, ${y})의 '${pixel}'가 팔레트에 없다`);
      }
    });
  });

  if (!sprite.outline) return;
  const last = sprite.rows.length - 1;
  sprite.rows.forEach((row, y) => {
    const edge = y === 0 || y === last ? row : `${row[0]}${row[width - 1]}`;
    if ([...edge].some((pixel) => pixel !== TRANSPARENT)) {
      throw new Error(`${sprite.name}: 테두리를 두를 자리(${y}번째 줄 가장자리)가 비어 있지 않다`);
    }
  });
}

/**
 * 글자 격자를 RGBA 픽셀로 바꾼다.
 * outline이면 그림 바깥의 빈 칸 중 위·아래·왼쪽·오른쪽에 그림이 닿은 칸을 테두리 색으로 칠한다.
 * 대각선은 빼야 모서리가 둥글게 떨어져서 픽셀 아트답게 보인다.
 */
export function rasterize(sprite: SpriteSource, palette: Palette, outlineColor: string): Raster {
  validateSprite(sprite, palette);
  const height = sprite.rows.length;
  const width = sprite.rows[0]?.length ?? 0;
  const rgba = new Uint8Array(width * height * 4);
  const paint = (x: number, y: number, hex: string): void => {
    rgba.set(hexToRgba(hex), (y * width + x) * 4);
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pixel = sprite.rows[y]?.[x] ?? TRANSPARENT;
      const color = palette[pixel];
      if (color) {
        paint(x, y, color);
      } else if (sprite.outline && isBorder(sprite.rows, x, y)) {
        paint(x, y, outlineColor);
      }
    }
  }
  return { width, height, rgba };
}

/** 비어 있으면서 위·아래·왼쪽·오른쪽 중 하나가 그림에 닿은 칸인지 */
function isBorder(rows: readonly string[], x: number, y: number): boolean {
  const isFilled = (column: number, row: number): boolean =>
    (rows[row]?.[column] ?? TRANSPARENT) !== TRANSPARENT;
  return (
    !isFilled(x, y) &&
    (isFilled(x - 1, y) || isFilled(x + 1, y) || isFilled(x, y - 1) || isFilled(x, y + 1))
  );
}

/** 테두리를 글자 격자에 미리 그려 넣는다. 배경까지 칠해진 그림처럼 자동 테두리를 쓸 수 없을 때 쓴다 */
export function drawOutline(rows: readonly string[], pixel: string): string[] {
  return rows.map((row, y) =>
    [...row].map((cell, x) => (isBorder(rows, x, y) ? pixel : cell)).join(''),
  );
}

/** 그림의 왼쪽과 오른쪽을 뒤집는다 */
export function flipRows(rows: readonly string[]): string[] {
  return rows.map((row) => [...row].reverse().join(''));
}

/** 왼쪽 반만 적은 줄을 좌우 대칭으로 펼친다. 앞을 보고 선 캐릭터를 적을 때 쓴다 */
export function mirrorRows(leftHalves: readonly string[]): string[] {
  const rightHalves = flipRows(leftHalves);
  return leftHalves.map((half, y) => half + (rightHalves[y] ?? ''));
}

/** 원래 글자 → 바꿀 글자 */
export type ColorSwap = Readonly<Record<string, string>>;

/** 색만 바꾼 그림을 만든다. swaps에 없는 글자는 그대로 둔다 */
export function recolor(rows: readonly string[], swaps: ColorSwap): string[] {
  return rows.map((row) => [...row].map((pixel) => swaps[pixel] ?? pixel).join(''));
}

/** 펼친 그림의 일부 칸만 바꾼다. 좌우가 다른 부분(반짝이는 점, 그늘)을 덧그릴 때 쓴다 */
export function patchRows(
  rows: readonly string[],
  patches: readonly { readonly x: number; readonly y: number; readonly pixels: string }[],
): string[] {
  const result = [...rows];
  for (const { x, y, pixels } of patches) {
    const row = result[y];
    if (row === undefined || x + pixels.length > row.length) {
      throw new Error(`덧그릴 자리가 그림 밖이다: (${x}, ${y}) '${pixels}'`);
    }
    result[y] = row.slice(0, x) + pixels + row.slice(x + pixels.length);
  }
  return result;
}
