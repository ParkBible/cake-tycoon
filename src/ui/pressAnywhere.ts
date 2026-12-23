import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { addHitZone } from './hitZone';
import type { Rect } from './rect';

const SCREEN: Rect = { left: 0, top: 0, width: GAME_WIDTH, height: GAME_HEIGHT };
const KEY_EVENTS = ['keydown-SPACE', 'keydown-ENTER'] as const;

/**
 * 화면 아무 데나 누르거나 스페이스·엔터를 치면 onPress를 부른다. 돌려준 함수를 부르면 그만 받는다.
 * 먼저 만든 버튼은 이 아래에 깔려서 눌리지 않으니, 같이 눌려야 하는 버튼은 나중에 만든다
 */
export function addPressAnywhere(scene: Phaser.Scene, onPress: () => void): () => void {
  const zone = addHitZone(scene, SCREEN, onPress);
  // 앞 화면에서 누른 엔터를 떼지 않고 있어도 대사가 저절로 넘어가지 않게, 꾹 눌러 반복되는 입력은 버린다
  const pressByKey = (event: KeyboardEvent) => {
    if (!event.repeat) onPress();
  };
  for (const key of KEY_EVENTS) scene.input.keyboard?.on(key, pressByKey);
  return () => {
    zone.destroy();
    for (const key of KEY_EVENTS) scene.input.keyboard?.off(key, pressByKey);
  };
}
