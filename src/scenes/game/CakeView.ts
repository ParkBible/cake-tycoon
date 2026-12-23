import Phaser from 'phaser';
import type { Order } from '../../core/order';
import { SPRITE_KEYS } from '../../ui/sprites';

/** 층별 그림을 겹쳐 만든 케이크. 접시 위 케이크와 말풍선 속 주문이 같이 쓴다. 케이크는 모든 층을 정한 주문과 모양이 같다 */
export class CakeView extends Phaser.GameObjects.Container {
  private readonly sheet: Phaser.GameObjects.Image;
  private readonly cream: Phaser.GameObjects.Image;
  private readonly topping: Phaser.GameObjects.Image;
  private shown: Order | null = null;

  /** bottom은 케이크 바닥 높이 */
  constructor(scene: Phaser.Scene, centerX: number, bottom: number) {
    super(scene, centerX, bottom);
    const newLayer = () => new Phaser.GameObjects.Image(scene, 0, 0, '').setOrigin(0.5, 1);
    this.sheet = newLayer();
    this.cream = newLayer();
    this.topping = newLayer();
    this.add([this.sheet, this.cream, this.topping]);
    this.setVisible(false);
  }

  /** 매 프레임 불러도 된다. 케이크가 그대로면 아무것도 하지 않는다 */
  show(cake: Order | null): void {
    if (cake === this.shown) return;
    this.shown = cake;
    this.setVisible(cake !== null);
    if (!cake) return;
    showLayer(this.sheet, SPRITE_KEYS.cakeSheet(cake.sheet));
    showLayer(this.cream, cake.cream && SPRITE_KEYS.cakeCream(cake.cream));
    showLayer(this.topping, cake.topping && SPRITE_KEYS.cakeTopping(cake.topping));
  }
}

function showLayer(image: Phaser.GameObjects.Image, key: string | null): void {
  image.setVisible(key !== null);
  if (key !== null) image.setTexture(key);
}
