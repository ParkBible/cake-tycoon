import type Phaser from 'phaser';
import { GAME_WIDTH } from '../../config';
import { expandRect, type Rect } from '../../ui/rect';
import { drawPixelPattern, drawThickFrame } from '../../ui/shapes';
import { SKIN_COLOR } from '../../ui/theme';
import { COUNTER, WORKTABLE } from './layout';

// 아직 진짜 그림이 없는 카운터·작업대와 짚는 손의 임시 그림. 네모와 색만으로 그리고, M5에서 픽셀 아트로 바꾼다.
// 화면 어디에 놓을지는 layout.ts가, 그 안을 어떻게 그릴지는 이 파일이 정한다.

type Graphics = Phaser.GameObjects.Graphics;

const COLORS = {
  counter: 0xb07850,
  counterEdge: 0x8a5a3a,
  worktable: 0xf6e7d8,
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

export function drawBackdrop(g: Graphics): void {
  g.fillStyle(COLORS.worktable);
  g.fillRect(0, WORKTABLE.top, GAME_WIDTH, WORKTABLE.height);
  g.fillStyle(COLORS.counter);
  g.fillRect(0, COUNTER.top, GAME_WIDTH, COUNTER.height);
  g.fillStyle(COLORS.counterEdge);
  g.fillRect(0, COUNTER.top + COUNTER.height - 2, GAME_WIDTH, 2);
}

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
