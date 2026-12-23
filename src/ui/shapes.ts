import type Phaser from 'phaser';
import { expandRect, type Rect } from './rect';
import { roundFrameSpans, roundRectSpans } from './roundRect';
import { UI_COLORS, paletteColor } from './theme';

// 네모로 그리는 공용 그림 조각

type Graphics = Phaser.GameObjects.Graphics;

/** 버튼과 카드의 귀퉁이를 깎는 정도 */
export const PANEL_CORNER = 2;
/** 버튼 아래쪽에 두께처럼 보이는 그늘의 높이 */
export const BUTTON_LIP = 3;

interface PanelColors {
  readonly border: number;
  readonly face: number;
  /** 버튼에만 있는 아래쪽 그늘. 지금은 못 눌러도 곧 다시 눌릴 버튼에는 남긴다 */
  readonly lip: number | null;
}

const PANELS = {
  button: { border: paletteColor('p'), face: paletteColor('C'), lip: paletteColor('P') },
  /** 그 화면에서 가장 많이 누를 버튼 */
  primary: { border: paletteColor('O'), face: paletteColor('P'), lip: paletteColor('p') },
  disabledButton: { border: paletteColor('P'), face: paletteColor('I'), lip: paletteColor('P') },
  card: { border: paletteColor('p'), face: paletteColor('C'), lip: null },
  disabledCard: { border: paletteColor('P'), face: paletteColor('I'), lip: null },
  /** 대화창 위의 이름표 */
  tag: { border: paletteColor('p'), face: paletteColor('P'), lip: null },
} as const satisfies Readonly<Record<string, PanelColors>>;

export type PanelStyle = keyof typeof PANELS;

export function fillRect(g: Graphics, rect: Rect, color: number): void {
  fillSpans(g, [rect], color);
}

/** 버튼과 카드의 바탕과 테두리 */
export function drawPanel(g: Graphics, rect: Rect, style: PanelStyle): void {
  const { border, face, lip } = PANELS[style];
  const inner = expandRect(rect, { horizontal: -1, vertical: -1 });
  const innerCorner = PANEL_CORNER - 1;
  fillSpans(g, roundRectSpans(rect, PANEL_CORNER), border);
  fillSpans(g, roundRectSpans(inner, innerCorner), lip ?? face);
  if (lip === null) return;
  const raised: Rect = { ...inner, height: inner.height - BUTTON_LIP };
  fillSpans(g, roundRectSpans(raised, innerCorner), face);
}

/** 네모의 맨 바깥 줄부터 바깥으로 두르는 둥근 테두리 */
export function drawRoundFrame(
  g: Graphics,
  rect: Rect,
  frame: { readonly corner: number; readonly thickness: number; readonly color: number },
): void {
  fillSpans(g, roundFrameSpans(rect, frame.corner, frame.thickness), frame.color);
}

/** 여럿 중 지금 고른 것에 두르는 테두리. 원래 테두리를 덮고 한 겹 더 두껍다 */
export function drawHighlight(g: Graphics, rect: Rect): void {
  drawRoundFrame(g, rect, { corner: PANEL_CORNER, thickness: 2, color: UI_COLORS.accent });
}

function fillSpans(g: Graphics, spans: readonly Rect[], color: number): void {
  g.fillStyle(color);
  for (const { left, top, width, height } of spans) g.fillRect(left, top, width, height);
}
