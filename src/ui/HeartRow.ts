import Phaser from 'phaser';
import { MAX_HEARTS } from '../data/alley/neighbors';
import { SPRITE_KEYS } from './sprites';

/** 하트 그림의 크기 (art/sprites/order.ts) */
const HEART = { width: 7, height: 6, gap: 2 } as const;

export const HEART_ROW = {
  width: MAX_HEARTS * (HEART.width + HEART.gap) - HEART.gap,
  height: HEART.height,
} as const;

/** 이웃과 얼마나 친한지 보여 주는 하트 한 줄. x와 y는 왼쪽 위 */
export class HeartRow extends Phaser.GameObjects.Container {
  private readonly hearts: readonly Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.hearts = Array.from({ length: MAX_HEARTS }, (_, index) =>
      new Phaser.GameObjects.Image(
        scene,
        index * (HEART.width + HEART.gap),
        0,
        SPRITE_KEYS.heartEmpty,
      ).setOrigin(0),
    );
    this.add([...this.hearts]);
  }

  /** lift는 마지막으로 찬 하트가 떠오른 높이 */
  show(count: number, lift = 0): this {
    this.hearts.forEach((heart, index) => {
      heart.setTexture(index < count ? SPRITE_KEYS.heartFull : SPRITE_KEYS.heartEmpty);
      heart.setY(index === count - 1 ? -lift : 0);
    });
    return this;
  }
}
