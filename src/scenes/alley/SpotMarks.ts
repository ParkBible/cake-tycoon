import Phaser from 'phaser';
import type { Spot } from '../../core/alley/spots';
import { isBlinkOn } from '../../ui/blink';
import { SPRITE_KEYS } from '../../ui/sprites';
import { toScreenPixel } from './WalkerImage';
import type { TapArea } from './tapArea';

/** "!"가 위아래로 까딱이는 것 */
const BOB = { intervalMs: 420, distance: 2 } as const;

/** 할 일이 있는 사람과 물건 위에 뜨는 "!" */
export class SpotMarks extends Phaser.GameObjects.Container {
  constructor(
    scene: Phaser.Scene,
    private readonly areaOf: (spot: Spot) => TapArea,
  ) {
    super(scene);
  }

  /** 까딱이느라 지금 떠 있는 높이. 함께 까딱이는 것을 놓을 때도 쓴다 */
  get lift(): number {
    return isBlinkOn(this.scene.time.now, BOB.intervalMs) ? BOB.distance : 0;
  }

  /** 표시가 없는 것은 넘긴다 */
  render(spots: readonly Spot[]): void {
    const marked = spots.filter(({ mark }) => mark !== null);
    while (this.length < marked.length) {
      const image = new Phaser.GameObjects.Image(this.scene, 0, 0, SPRITE_KEYS.alleyMark('main'));
      this.add(image.setOrigin(0.5, 1));
    }
    this.getAll<Phaser.GameObjects.Image>().forEach((image, index) => {
      const spot = marked[index];
      image.setVisible(spot !== undefined);
      if (!spot?.mark) return;
      image
        .setTexture(SPRITE_KEYS.alleyMark(spot.mark))
        .setPosition(toScreenPixel(spot.x), this.areaOf(spot).markBottom - this.lift);
    });
  }
}
