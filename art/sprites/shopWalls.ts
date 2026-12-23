import type { Rect } from '../../src/ui/rect.ts';
import type { Painter } from '../painter.ts';
import { tone, type Tone } from '../ramps.ts';
import { castShadow, sunken } from '../scenery.ts';

// 가게 벽지와 바닥. 하루 장사 화면과 메뉴 화면이 같은 가게 안으로 보이게 같이 쓴다

const STRIPE = 20;
export const WALLPAPER_HEART = ['.#.#.', '#####', '#####', '.###.', '..#..'];
const WALLPAPER_CROWN = ['#..#..#', '##.#.##', '#######', '#######'];
/** 벽지 무늬가 프릴 아래에서 시작하는 거리, 줄 간격, 나무판과 붙어 보이지 않게 떼어 두는 거리 */
const PATTERN = { belowValance: 18, step: 18, aboveWainscot: 10 } as const;
/** 천장 띠에서 늘어진 천 한 폭 */
const DRAPE = { width: 20, height: 9 } as const;
const PANEL = 32;
const TILE = 20;

export interface WallLayout {
  /** 글자가 읽히게 무늬 없이 비워 두는 천장 띠의 높이 */
  readonly valanceHeight: number;
  /** 벽지가 끝나고 크림색 나무판이 시작하는 높이 */
  readonly wainscotTop: number;
  readonly bottom: number;
}

/** 분홍 줄무늬 벽지에 작은 하트와 왕관, 위에는 천을 드리운 천장 띠, 아래에는 크림색 나무판 */
export function drawWallpaper(p: Painter, wall: WallLayout): void {
  const { valanceHeight, wainscotTop } = wall;
  const { width } = p;
  drawStripes(p, { top: 0, bottom: wainscotTop, stripe: STRIPE });
  const firstPatternY = valanceHeight + PATTERN.belowValance;
  const lastPatternY = wainscotTop - PATTERN.aboveWainscot;
  for (let x = 0; x < width; x += STRIPE * 2) {
    for (let row = 0; firstPatternY + row * PATTERN.step <= lastPatternY; row++) {
      const isHeart = (x / (STRIPE * 2) + row) % 2 === 0;
      const [pattern, inset] = isHeart ? [WALLPAPER_HEART, 7] : [WALLPAPER_CROWN, 6];
      p.stamp(pattern, x + STRIPE + inset, firstPatternY + row * PATTERN.step, {
        '#': tone('rose', 3),
      });
    }
  }
  drawValance(p, valanceHeight, DRAPE);
  drawWainscot(p, wall);
}

/** 분홍과 크림색이 번갈아 놓인 벽지. 크림색 줄 양 끝에 가는 흰 줄이 있다 */
export function drawStripes(
  p: Painter,
  {
    top,
    bottom,
    stripe,
  }: { readonly top: number; readonly bottom: number; readonly stripe: number },
): void {
  const height = bottom - top;
  p.rect(0, top, p.width, height, tone('rose', 4));
  for (let x = 0; x < p.width; x += stripe * 2) {
    p.rect(x, top, stripe, height, tone('cream', 3))
      .rect(x + 1, top, 1, height, tone('cream', 4))
      .rect(x + stripe - 2, top, 1, height, tone('cream', 4));
  }
}

/** 천장 띠. 금색 줄 아래로 천이 늘어지고 벽에 그림자를 드리운다 */
export function drawValance(
  p: Painter,
  height: number,
  drape: Pick<Rect, 'width' | 'height'>,
): void {
  const { width } = p;
  castShadow(p, { left: 0, top: height, width, height: drape.height + 4 });
  p.rect(0, 0, width, height, tone('cream', 4));
  drawDrapes(p, height, drape);
  p.rect(0, height - 2, width, 1, tone('gold', 3))
    .rect(0, height - 1, width, 1, tone('gold', 2))
    .rect(0, height, width, 1, tone('gold', 1));
}

/** 가운데가 처진 천을 이어 단다. 끝에는 흰 레이스를 달고, 주름은 양옆으로 모인다 */
export function drawDrapes(p: Painter, top: number, drape: Pick<Rect, 'width' | 'height'>): void {
  for (let left = 0; left < p.width; left += drape.width) drawDrape(p, { left, top, ...drape });
}

function drawDrape(p: Painter, { left, top, width, height }: Rect): void {
  const half = width / 2;
  for (let dx = 0; dx < width; dx++) {
    const fromCenter = Math.abs(dx + 0.5 - half) / half;
    const depth = Math.round(height * Math.sqrt(1 - fromCenter ** 2 * 0.9));
    const isFold = dx === 4 || dx === width - 5;
    const face: Tone = isFold || fromCenter > 0.9 ? 1 : dx > 5 && dx < half ? 3 : 2;
    p.rect(left + dx, top, 1, depth, tone('rose', face))
      .rect(left + dx, top + depth, 1, 2, tone('cream', 4))
      .set(left + dx, top + depth + 2, tone('cream', dx % 4 < 2 ? 4 : 2));
  }
}

/** 벽 아래쪽에 두른 크림색 나무판 */
export function drawWainscot(
  p: Painter,
  { wainscotTop, bottom }: Pick<WallLayout, 'wainscotTop' | 'bottom'>,
): void {
  const { width } = p;
  p.rect(0, wainscotTop, width, bottom - wainscotTop, tone('cream', 3))
    .rect(0, wainscotTop - 1, width, 1, tone('rose', 3))
    .rect(0, wainscotTop, width, 2, tone('cream', 4))
    .rect(0, wainscotTop + 2, width, 1, tone('cream', 2))
    .rect(0, wainscotTop + 3, width, 1, tone('cream', 1))
    .rect(0, wainscotTop + 4, width, 1, tone('cream', 2));
  const panelHeight = bottom - wainscotTop - 11;
  // 나무판이 딱 떨어지지 않는 너비에서는 남는 자리를 양 끝에 똑같이 나눈다
  const firstPanelX = (width % PANEL) / 2;
  for (let x = firstPanelX; x + PANEL <= width; x += PANEL) {
    const panel = { left: x + 4, top: wainscotTop + 8, width: PANEL - 8, height: panelHeight };
    sunken(p, panel, 'cream');
    p.rect(x + 6, wainscotTop + 10, PANEL - 12, panelHeight - 4, tone('cream', 4));
  }
}

/** 분홍과 크림색이 번갈아 놓인 바닥 타일. 왼쪽 위 모서리가 빛을 받는다 */
export function drawTiles(p: Painter, top: number, bottom: number): void {
  for (let y = top; y < bottom; y += TILE) {
    for (let x = 0; x < p.width; x += TILE) {
      const isPink = (x / TILE + (y - top) / TILE) % 2 === 0;
      const face = isPink ? tone('rose', 4) : tone('cream', 3);
      p.rect(x, y, TILE, TILE, face)
        .rect(x, y + TILE - 1, TILE, 1, tone('cream', 2))
        .rect(x + TILE - 1, y, 1, TILE, tone('cream', 2))
        .rect(x + 1, y + 1, 4, 1, tone('cream', 4))
        .rect(x + 1, y + 1, 1, 4, tone('cream', 4));
      // 귀퉁이가 만나는 자리에 작은 마름모 타일
      if (!isPink) p.set(x + TILE - 1, y + TILE - 1, tone('rose', 2));
    }
  }
}
