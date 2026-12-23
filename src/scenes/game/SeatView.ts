import Phaser from 'phaser';
import { customerLooks, customerMood, heartsLeft, type Customer } from '../../core/customer';
import type { Point } from '../../ui/arc';
import { fly } from '../../ui/motion';
import { centeredRowLeft, spreadAround } from '../../ui/rect';
import { SPRITE_KEYS } from '../../ui/sprites';
import { CakeView } from './CakeView';
import { BUBBLE_CAKE_STEP, GROUP_STEP, HEART, bubblePlace, type KitchenLayout } from './layout';

/** 깨진 하트 두 조각이 양옆으로 벌어지며 떨어진다 */
const HEART_BREAK = { spread: 8, fall: 14, arcHeight: 10, durationMs: 450 } as const;

/**
 * 손님 자리 하나. 손님과 주문 말풍선, 말풍선 속 케이크와 인내심 하트.
 * 손님은 카운터 뒤에 서서 허리 위만 보인다
 */
export class SeatView extends Phaser.GameObjects.Container {
  private readonly bubble: Phaser.GameObjects.Image;
  private readonly hearts: readonly Phaser.GameObjects.Image[];
  /** 함께 온 사람과 주문이 늘어나는 만큼 만들어 두고 다시 쓴다 */
  private readonly people: Phaser.GameObjects.Image[] = [];
  private readonly cakes: CakeView[] = [];
  private shown: Customer | null = null;
  /** 이 자리로 날아오고 있는 케이크 수 */
  private incomingCakes = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly layout: KitchenLayout,
    private readonly centerX: number,
    maxHearts: number,
  ) {
    super(scene, 0, 0);
    const { top, heartsTop } = bubblePlace(layout);
    this.bubble = this.addImage(centerX, top).setOrigin(0.5, 0);
    const rowLeft = centeredRowLeft(centerX, maxHearts, HEART.width, HEART.gap);
    this.hearts = Array.from({ length: maxHearts }, (_, i) =>
      this.addImage(rowLeft + i * (HEART.width + HEART.gap), heartsTop).setOrigin(0),
    );
  }

  show(customer: Customer | null): void {
    if (this.incomingCakes > 0) return;
    const previous = this.shown;
    this.shown = customer;
    this.setVisible(customer !== null);
    if (!customer) return;
    this.showPeople(customer);
    this.showOrders(customer);

    const heartCount = heartsLeft(customer);
    this.hearts.forEach((heart, i) => {
      heart.setTexture(i < heartCount ? SPRITE_KEYS.heartFull : SPRITE_KEYS.heartEmpty);
    });
    if (previous?.id === customer.id) this.breakHearts(heartCount, heartsLeft(previous));
  }

  /** 케이크가 날아오는 동안 지금 모습을 그대로 둔다. 닿으면 release를 부른다 */
  hold(): void {
    this.incomingCakes += 1;
  }

  release(): void {
    this.incomingCakes -= 1;
  }

  /** 화나서 떠난 손님의 마지막 하트. 손님이 자리에서 사라지기 전에 부른다 */
  breakLastHeart(): void {
    if (this.shown) this.breakHearts(0, heartsLeft(this.shown));
  }

  /** 하트 수가 previousCount에서 count로 줄었을 때 없어진 하트를 깨뜨린다 */
  private breakHearts(count: number, previousCount: number): void {
    for (const heart of this.hearts.slice(count, previousCount)) {
      this.dropHeartPiece(heart, 'left', -HEART_BREAK.spread);
      this.dropHeartPiece(heart, 'right', HEART_BREAK.spread);
    }
  }

  /** 손님이 떠나도 조각은 마저 떨어지게 이 자리(Container) 밖에 만든다 */
  private dropHeartPiece({ x, y }: Point, side: 'left' | 'right', offsetX: number): void {
    const piece = this.scene.add.image(x, y, SPRITE_KEYS.heartPiece(side)).setOrigin(0);
    fly(this.scene, piece, {
      from: { x, y },
      to: { x: x + offsetX, y: y + HEART_BREAK.fall },
      arcHeight: HEART_BREAK.arcHeight,
      durationMs: HEART_BREAK.durationMs,
      onArrive: () => piece.destroy(),
    });
  }

  private showPeople(customer: Customer): void {
    const looks = customerLooks(customer);
    const mood = customerMood(customer);
    const xs = spreadAround(this.centerX, looks.length, GROUP_STEP);
    while (this.people.length < looks.length) {
      this.people.push(this.addImage(this.centerX, this.layout.counterTop).setOrigin(0.5, 1));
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
    const cake = new CakeView(this.scene, this.centerX, bubblePlace(this.layout).cakeBottom);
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
