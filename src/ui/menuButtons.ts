import type Phaser from 'phaser';
import { addButtonRow, type RowButton, type TextButton } from './TextButton';
import { screenShapeOf, screenSizeOf } from './screen';

/** 메뉴 화면 아래쪽 버튼 크기. 누르는 범위까지 더하면 높이가 손가락으로 누르기 좋은 44px이다 */
export const MENU_BUTTON = { width: 112, height: 36, gap: 16 } as const;

/** 맨 아랫줄 버튼과 화면 아래 끝 사이. 저장 안내(storageNotice.ts)와 디버그 버튼이 들어간다 */
const BOTTOM_MARGIN = 40;
/** 세로 화면에서는 한 줄에 두 개씩 놓고, 하나 남으면 줄을 다 채운다 */
const TALL_ROW = { perRow: 2, width: 320, gapBelow: 12 } as const;

/** 메뉴 화면 아래쪽에 버튼을 놓는다. 가로 화면에서는 한 줄, 세로 화면에서는 두 개씩 아래로 쌓는다 */
export function addMenuButtons(scene: Phaser.Scene, buttons: readonly RowButton[]): TextButton[] {
  const lastTop = screenSizeOf(scene).height - BOTTOM_MARGIN - MENU_BUTTON.height;
  if (screenShapeOf(scene) === 'wide') {
    return addButtonRow(scene, { ...MENU_BUTTON, top: lastTop }, buttons);
  }
  const { perRow, width, gapBelow } = TALL_ROW;
  const { height, gap } = MENU_BUTTON;
  const rowCount = Math.ceil(buttons.length / perRow);
  return Array.from({ length: rowCount }, (_, row) => {
    const inRow = buttons.slice(row * perRow, (row + 1) * perRow);
    const buttonWidth = (width - gap * (inRow.length - 1)) / inRow.length;
    const top = lastTop - (rowCount - 1 - row) * (height + gapBelow);
    return addButtonRow(scene, { top, width: buttonWidth, height, gap }, inRow);
  }).flat();
}
