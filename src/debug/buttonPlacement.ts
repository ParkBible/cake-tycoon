import type Phaser from 'phaser';
import type { Rect } from '../ui/rect';
import { screenSizeOf } from '../ui/screen';

const LEFT = 12;
const HEIGHT = 20;
const BOTTOM_MARGIN = 8;

/** 디버그 버튼은 어느 화면에서나 왼쪽 아래에서 시작한다 */
export function debugButtonArea(scene: Phaser.Scene): Omit<Rect, 'width'> {
  return { left: LEFT, top: screenSizeOf(scene).height - BOTTOM_MARGIN - HEIGHT, height: HEIGHT };
}
