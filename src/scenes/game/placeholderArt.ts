import type Phaser from 'phaser';
import { expandRect, type Rect } from '../../ui/rect';
import { drawPixelPattern, drawThickFrame } from '../../ui/shapes';
import { SKIN_COLOR } from '../../ui/theme';

// 튜토리얼에서 새미가 짚어 주는 테두리와 손. 손은 임시 그림이고 M5에서 픽셀 아트로 바꾼다.

type Graphics = Phaser.GameObjects.Graphics;

const COLORS = {
  spotlight: 0xffa800,
  handOutline: 0x5a3a48,
} as const;

// ── 그림 안쪽 치수 ──
const SPOTLIGHT_THICKNESS = 2;
const HAND_PIXELS = {
  outline: [
    '...XX......',
    '..X..X.....',
    '..X..X.....',
    '..X..XXX...',
    '..X..X..XX.',
    'XXX..X..X.X',
    'X.X.......X',
    'X.........X',
    '.X........X',
    '..X......X.',
    '..XXXXXXXX.',
  ],
  skin: [
    '...........',
    '...XX......',
    '...XX......',
    '...XX......',
    '...XX.XX...',
    '...XX.XX.X.',
    '.X.XXXXXXX.',
    '.XXXXXXXXX.',
    '..XXXXXXXX.',
    '...XXXXXX..',
    '...........',
  ],
} as const;
/** tipX는 손가락 끝이 그림 왼쪽에서 몇 칸째인지, inset은 짚는 점이 모서리에서 안쪽으로 들어간 거리 */
const HAND = { tipX: 4, inset: 14, pixelSize: 2 } as const;

/** 튜토리얼이 짚는 곳을 두르는 테두리. 원래 테두리를 가리지 않게 바깥에 그린다 */
export function drawSpotlight(g: Graphics, rect: Rect): void {
  const outer = expandRect(rect, {
    horizontal: SPOTLIGHT_THICKNESS,
    vertical: SPOTLIGHT_THICKNESS,
  });
  drawThickFrame(g, outer, SPOTLIGHT_THICKNESS, COLORS.spotlight);
}

/** 짚는 손. 글자와 케이크를 가리지 않게 오른쪽 아래 모서리 안쪽을 짚는다. offsetY만큼 내려 그린다 */
export function drawPointingHand(g: Graphics, target: Rect, offsetY: number): void {
  const { tipX, inset, pixelSize } = HAND;
  const left = target.left + target.width - inset - tipX * pixelSize;
  const top = target.top + target.height - inset + offsetY;
  drawPixelPattern(g, HAND_PIXELS.skin, left, top, SKIN_COLOR, pixelSize);
  drawPixelPattern(g, HAND_PIXELS.outline, left, top, COLORS.handOutline, pixelSize);
}
