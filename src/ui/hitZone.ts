import Phaser from 'phaser';
import type { Rect } from './rect';

/** 눈에 안 보이는 누르기 영역. 그림은 따로 그리고, 누르는 범위만 이걸로 잡는다 */
export function addHitZone(
  scene: Phaser.Scene,
  rect: Rect,
  onPress: () => void,
): Phaser.GameObjects.Zone {
  return scene.add
    .zone(rect.left, rect.top, rect.width, rect.height)
    .setOrigin(0)
    .setInteractive({ useHandCursor: true })
    .on(Phaser.Input.Events.POINTER_DOWN, onPress);
}
