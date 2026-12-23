import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import type { BigWordId } from '../data/bigWords';
import { SPRITE_KEYS } from './sprites';

/** 다른 그림보다 크게 키워서 만들던 케이크에서 눈을 떼지 않아도 보인다 */
const SCALE = 2;
/** 아래에서 튀어 올라와 자리를 잡는 움직임 */
const POP = { distance: 24, durationMs: 220 } as const;

export interface BigWordOptions {
  /** 자리를 잡았을 때 글자 아래쪽 높이 */
  readonly bottom: number;
  readonly durationMs: number;
}

/** 화면 가운데에 큰 말을 잠깐 띄운다. 누르는 것을 막지 않는다 */
export function showBigWord(
  scene: Phaser.Scene,
  word: BigWordId,
  { bottom, durationMs }: BigWordOptions,
): void {
  const image = scene.add
    .image(GAME_WIDTH / 2, bottom + POP.distance, SPRITE_KEYS.bigWord(word))
    .setOrigin(0.5, 1)
    .setScale(SCALE);
  scene.tweens.add({
    targets: image,
    y: bottom,
    duration: POP.durationMs,
    ease: 'Back.easeOut',
    // 키운 그림은 Phaser가 좌표를 반올림해 주지 않아서 움직이는 동안 픽셀이 어긋난다
    onUpdate: () => image.setY(Math.round(image.y)),
  });
  scene.time.delayedCall(durationMs, () => image.destroy());
}
