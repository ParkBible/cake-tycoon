import type Phaser from 'phaser';
import { TextButton } from '../ui/TextButton';
import { cornerButtonRect } from '../ui/cornerButton';
import { DIALOG_MARGIN_X } from '../ui/dialogLayout';
import type { Rect } from '../ui/rect';
import { screenShapeOf, screenSizeOf } from '../ui/screen';

/** gap은 소리 버튼이나 대화창과의 사이 */
const SKIP = { width: 72, height: 24, gap: 8 } as const;
const HIT_PADDING = { horizontal: 4, vertical: 6 } as const;

/**
 * 말도 놀이도 싸움도 소리 버튼 왼쪽에서 건너뛴다. 맨 윗줄에 글자가 있는 화면은 dialogTop을 주면 대화창 바로 위에 놓는다.
 * 화면 전체를 덮는 누르기 영역(addPressAnywhere, Talk)보다 뒤에 만들거나 맨 앞으로 올려야 눌린다
 */
export function addSkipButton(
  scene: Phaser.Scene,
  onPress: () => void,
  { dialogTop }: { readonly dialogTop?: number } = {},
): TextButton {
  return scene.add.existing(
    new TextButton(scene, {
      rect: dialogTop === undefined ? besideSoundButton(scene) : aboveDialog(scene, dialogTop),
      label: '건너뛰기',
      onPress,
      hitPadding: HIT_PADDING,
    }),
  );
}

function besideSoundButton(scene: Phaser.Scene): Rect {
  const { left, top } = cornerButtonRect(screenSizeOf(scene).width);
  const { width, height, gap } = SKIP;
  return { left: left - gap - width, top, width, height };
}

/** 대화창 오른쪽 끝에 맞춘다. 왼쪽에는 말하는 사람이 서 있다 */
function aboveDialog(scene: Phaser.Scene, dialogTop: number): Rect {
  const { width, height, gap } = SKIP;
  const right = screenSizeOf(scene).width - DIALOG_MARGIN_X[screenShapeOf(scene)];
  return { left: right - width, top: dialogTop - gap - height, width, height };
}
