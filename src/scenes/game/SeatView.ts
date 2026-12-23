import Phaser from 'phaser';
import { customerLooks, customerMood, heartsLeft, type Customer } from '../../core/customer';
import { centeredRowLeft, spreadAround } from '../../ui/rect';
import { SPRITE_KEYS } from '../../ui/sprites';
import { CakeView } from './CakeView';
import { BUBBLE, BUBBLE_CAKE_STEP, GROUP_STEP, HEART, PERSON_BOTTOM } from './layout';

/** 손님 자리 하나. 손님과 주문 말풍선, 말풍선 속 케이크와 인내심 하트 */
export class SeatView extends Phaser.GameObjects.Container {
  private readonly bubble: Phaser.GameObjects.Image;
  private readonly hearts: readonly Phaser.GameObjects.Image[];
  /** 함께 온 사람과 주문이 늘어나는 만큼 만들어 두고 다시 쓴다 */
  private readonly people: Phaser.GameObjects.Image[] = [];
  private readonly cakes: CakeView[] = [];

  constructor(
    scene: Phaser.Scene,
    private readonly centerX: number,
    maxHearts: number,
  ) {
    super(scene, 0, 0);
    this.bubble = this.addImage(centerX, BUBBLE.top).setOrigin(0.5, 0);
    const heartsLeftX = centeredRowLeft(centerX, maxHearts, HEART.width, HEART.gap);
    this.hearts = Array.from({ length: maxHearts }, (_, i) =>
      this.addImage(heartsLeftX + i * (HEART.width + HEART.gap), BUBBLE.heartsTop).setOrigin(0),
    );
  }

  show(customer: Customer | null): void {
    this.setVisible(customer !== null);
    if (!customer) return;
    this.showPeople(customer);
    this.showOrders(customer);

    const heartCount = heartsLeft(customer);
    this.hearts.forEach((heart, i) => {
      heart.setTexture(i < heartCount ? SPRITE_KEYS.heartFull : SPRITE_KEYS.heartEmpty);
    });
  }

  private showPeople(customer: Customer): void {
    const looks = customerLooks(customer);
    const mood = customerMood(customer);
    const xs = spreadAround(this.centerX, looks.length, GROUP_STEP);
    while (this.people.length < looks.length) {
      this.people.push(this.addImage(this.centerX, PERSON_BOTTOM).setOrigin(0.5, 1));
    }
    this.people.forEach((person, i) => {
      const look = looks[i];
      person.setVisible(look !== undefined);
      if (look) person.setTexture(SPRITE_KEYS.customer(look, mood)).setX(xs[i] ?? this.centerX);
    });
  }

  private showOrders({ orders }: Customer): void {
    this.bubble.setTexture(
      orders.length > 1 ? SPRITE_KEYS.orderBubbleWide : SPRITE_KEYS.orderBubble,
    );
    const xs = spreadAround(this.centerX, orders.length, BUBBLE_CAKE_STEP);
    while (this.cakes.length < orders.length) this.addCake();
    this.cakes.forEach((cake, i) => {
      cake.show(orders[i] ?? null);
      cake.setX(xs[i] ?? this.centerX);
    });
  }

  private addCake(): void {
    const cake = new CakeView(this.scene, this.centerX, BUBBLE.cakeBottom);
    this.cakes.push(cake);
    this.add(cake);
  }

  /** 그림은 손님이 앉을 때 정해지므로 빈 그림으로 만들어 둔다 */
  private addImage(x: number, y: number): Phaser.GameObjects.Image {
    const image = new Phaser.GameObjects.Image(this.scene, x, y, '');
    this.add(image);
    return image;
  }
}
