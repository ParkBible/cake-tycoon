import type Phaser from 'phaser';
import { TextButton } from '../../ui/TextButton';
import { cornerButtonRect } from '../../ui/cornerButton';
import { screenSizeOf } from '../../ui/screen';

/** 소리 버튼 왼쪽 */
const SKIP = { width: 72, height: 24, gap: 8 } as const;
const HIT_PADDING = { horizontal: 4, vertical: 6 } as const;

/** 말도 놀이도 싸움도 같은 자리에서 건너뛴다. 나중에 얹은 것에 덮이면 안 눌리니, 얹을 때마다 맨 앞으로 올린다 */
export function addSkipButton(scene: Phaser.Scene, onPress: () => void): TextButton {
  const { left, top } = cornerButtonRect(screenSizeOf(scene).width);
  const { width, height, gap } = SKIP;
  return scene.add.existing(
    new TextButton(scene, {
      rect: { left: left - gap - width, top, width, height },
      label: '건너뛰기',
      onPress,
      hitPadding: HIT_PADDING,
    }),
  );
}
