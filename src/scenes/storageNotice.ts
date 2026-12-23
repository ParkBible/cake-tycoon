import type Phaser from 'phaser';
import type { ScreenShape } from '../config';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { screenShapeOf, screenSizeOf } from '../ui/screen';
import { TEXT_COLORS } from '../ui/theme';

/** 세로 화면에는 한 줄에 다 들어가지 않는다 */
const NOTICES: Readonly<Record<ScreenShape, { readonly y: number; readonly text: string }>> = {
  wide: { y: 332, text: '이 브라우저에는 저장할 수 없어요. 창을 닫으면 기록이 사라져요' },
  tall: { y: 604, text: '이 브라우저에는 저장할 수 없어요.\n창을 닫으면 기록이 사라져요' },
};

/** 창을 닫으면 기록이 사라지는 브라우저라면, 며칠씩 하기 전에 화면 아래쪽에 알려 준다 */
export function addStorageNotice(scene: Phaser.Scene): void {
  if (saveStore.isPersistent) return;
  addPixelText(scene, {
    ...NOTICES[screenShapeOf(scene)],
    x: screenSizeOf(scene).width / 2,
    color: TEXT_COLORS.angry,
    align: 'center',
  });
}
