import type { PixelCanvas } from '../canvas.ts';
import { mirrorRows } from '../sprite.ts';

// 가게 벽지와 바닥. 하루 장사 화면과 메뉴 화면이 같은 가게 안으로 보이게 같이 쓴다

const STRIPE = 20;
const WALLPAPER_HEART = ['.P.P.', '.PPP.', '..P..'];
const WALLPAPER_CROWN = ['P.P.P', 'PPPPP', 'PPPPP'];
/** 천장 띠 아래에 늘어진 프릴 한 칸 */
const VALANCE_FRILL = mirrorRows([
  'vvvvvvvvvv',
  'PPPPPPPPPP',
  'PPPPPPPPPP',
  'pPPPPPPPPP',
  '.pPPPPPPPP',
  '..pPPPPPPP',
  '...ppPPPPP',
  '.....ppppp',
]);
/** 벽지 무늬가 프릴 아래에서 시작하는 거리, 줄 간격, 나무판과 붙어 보이지 않게 떼어 두는 거리 */
const PATTERN = { belowValance: 14, step: 16, aboveWainscot: 10 } as const;
const PANEL = 32;
const TILE = 20;

export interface WallLayout {
  /** 글자가 읽히게 무늬 없이 비워 두는 천장 띠의 높이 */
  readonly valanceHeight: number;
  /** 벽지가 끝나고 크림색 나무판이 시작하는 높이 */
  readonly wainscotTop: number;
  readonly bottom: number;
  /** 가구에 가려지는 왼쪽 끝. 여기까지는 벽지에 무늬를 넣지 않는다 */
  readonly plainUntil?: number;
}

/** 분홍 줄무늬 벽지에 작은 하트와 왕관, 위에는 프릴 달린 천장 띠, 아래에는 크림색 나무판 */
export function drawWallpaper(
  canvas: PixelCanvas,
  { valanceHeight, wainscotTop, bottom, plainUntil = 0 }: WallLayout,
): void {
  const firstPatternY = valanceHeight + PATTERN.belowValance;
  const lastPatternY = wainscotTop - PATTERN.aboveWainscot;
  const { width } = canvas;
  for (let x = 0; x < width; x += STRIPE * 2) {
    canvas.rect(x, 0, STRIPE, wainscotTop, 'C');
    if (x + STRIPE < plainUntil) continue;
    for (let row = 0; firstPatternY + row * PATTERN.step <= lastPatternY; row++) {
      const isHeart = (x / (STRIPE * 2) + row) % 2 === 0;
      const pattern = isHeart ? WALLPAPER_HEART : WALLPAPER_CROWN;
      canvas.stamp(pattern, x + STRIPE + 7, firstPatternY + row * PATTERN.step);
    }
  }

  canvas.rect(0, 0, width, valanceHeight, 'C');
  for (let x = 0; x < width; x += STRIPE) canvas.stamp(VALANCE_FRILL, x, valanceHeight);

  canvas
    .rect(0, wainscotTop, width, bottom - wainscotTop, 'C')
    .rect(0, wainscotTop, width, 1, 'P')
    .rect(0, wainscotTop + 3, width, 1, 'c');
  const panelHeight = bottom - wainscotTop - 10;
  // 나무판이 딱 떨어지지 않는 너비에서는 남는 자리를 양 끝에 똑같이 나눈다
  const firstPanelX = (width % PANEL) / 2;
  for (let x = firstPanelX; x + PANEL <= width; x += PANEL) {
    canvas
      .rect(x + 4, wainscotTop + 7, PANEL - 8, panelHeight, 'c')
      .rect(x + 5, wainscotTop + 8, PANEL - 10, panelHeight - 2, 'C');
  }
}

/** 분홍과 크림색이 번갈아 놓인 바닥 타일. 분홍 칸은 도화지 바탕색(I)을 그대로 둔다 */
export function drawTiles(canvas: PixelCanvas, top: number, bottom: number): void {
  for (let y = top; y < bottom; y += TILE) {
    const isOddRow = ((y - top) / TILE) % 2 === 1;
    for (let x = isOddRow ? TILE : 0; x < canvas.width; x += TILE * 2) {
      canvas.rect(x, y, TILE, Math.min(TILE, bottom - y), 'C');
    }
  }
}
