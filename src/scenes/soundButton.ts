import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { isMuted } from '../core/soundSettings';
import { settingsStore } from '../storage/settingsStore';
import { CORNER_BUTTON } from '../ui/cornerButton';
import { addHitZone } from '../ui/hitZone';
import type { Rect } from '../ui/rect';
import { BUTTON_LIP, drawPanel } from '../ui/shapes';
import { SPRITE_KEYS } from '../ui/sprites';
import { withClick } from '../ui/withClick';
import { openSoundSettings } from './navigation';

/** 그림은 작게 두고 화면 구석까지 넓게 눌리게 한다. 아래로는 첫 손님 자리와 겹치지 않는다 */
const HIT: Rect = { left: GAME_WIDTH - 44, top: 0, width: 44, height: 40 };

/**
 * 소리 크기를 바꾸는 스피커 버튼. 둘 다 끄면 그림이 바뀐다.
 * 화면 전체를 덮는 누르기 영역(addPressAnywhere, Talk)이 있으면 그 뒤에 만들어야 눌린다
 */
export function addSoundButton(scene: Phaser.Scene): void {
  drawPanel(scene.add.graphics(), CORNER_BUTTON, 'button');
  const icon = scene.add.image(0, 0, SPRITE_KEYS.speaker).setOrigin(0);
  icon.setPosition(
    CORNER_BUTTON.left + Math.round((CORNER_BUTTON.width - icon.width) / 2),
    CORNER_BUTTON.top + Math.round((CORNER_BUTTON.height - BUTTON_LIP - icon.height) / 2),
  );
  const refresh = () => {
    icon.setTexture(isMuted(settingsStore.sound) ? SPRITE_KEYS.speakerMuted : SPRITE_KEYS.speaker);
  };
  refresh();
  scene.events.on(Phaser.Scenes.Events.RESUME, refresh);
  icon.once(Phaser.GameObjects.Events.DESTROY, () =>
    scene.events.off(Phaser.Scenes.Events.RESUME, refresh),
  );

  addHitZone(
    scene,
    HIT,
    withClick(() => openSoundSettings(scene)),
  );
}
