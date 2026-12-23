import type Phaser from 'phaser';
import { SCREEN_SIZES, type ScreenShape, type ScreenSize } from '../config';

// 창 모양이 바뀌면 떠 있는 화면을 새로 만든다 (scenes/navigation.ts의 rebuildScenes).
// 그래서 화면을 만들 때 한 번만 물어보면 되고, 떠 있는 동안에는 바뀌지 않는다

/** 이 화면을 어느 배치로 그릴지 */
export function screenShapeOf(scene: Phaser.Scene): ScreenShape {
  return scene.scale.width === SCREEN_SIZES.wide.width ? 'wide' : 'tall';
}

export function screenSizeOf(scene: Phaser.Scene): ScreenSize {
  return SCREEN_SIZES[screenShapeOf(scene)];
}
