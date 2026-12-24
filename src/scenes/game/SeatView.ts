import Phaser from 'phaser';
import { customerMood, heartsLeft, type Customer } from '../../core/customer';
import { isScary, isSneaking, sneakProgress } from '../../core/troublemaker';
import type { Point } from '../../ui/arc';
import { isBlinkOn } from '../../ui/blink';
import { fly } from '../../ui/motion';
import { centeredRowLeft, spreadAround } from '../../ui/rect';
import { SPRITE_KEYS } from '../../ui/sprites';
import { CakeView } from './CakeView';
import { BUBBLE_ITEM_STEP, GROUP_STEP, HEART, bubblePlace, type KitchenLayout } from './layout';

/** 깨진 하트 두 조각이 양옆으로 벌어지며 떨어진다 */
const HEART_BREAK = { spread: 8, fall: 14, arcHeight: 10, durationMs: 450 } as const;

/** 먹튀 손님은 카운터 뒤로 몸을 낮추며 빠져나간다. 끝까지 모자 꼭대기는 보여야 누를 데를 안다 */
const SNEAK = { visiblePx: 12, swayPx: 2, swayMs: 120 } as const;
/** 민구가 째려보면 움찔한다 */
const FLINCH = { offsetPx: 2, durationMs: 160, blinkMs: 40 } as const;

/**
 * 손님 자리 하나. 손님과 주문 말풍선, 말풍선 속 케이크와 냉차, 인내심 하트.
 * 손님은 카운터 뒤에 서서 허리 위만 보인다
 */
export class SeatView extends Phaser.GameObjects.Container {
  private readonly bubble: Phaser.GameObjects.Image;
  private readonly hearts: readonly Phaser.GameObjects.Image[];
  /** 함께 온 사람과 주문이 늘어나는 만큼 만들어 두고 다시 쓴다 */
  private readonly people: Phaser.GameObjects.Image[] = [];
  private readonly cakes: CakeView[] = [];
  /** 냉차를 시킨 손님의 말풍선에서 케이크 오른쪽에 뜬다 */
  private readonly icedTea: Phaser.GameObjects.Image;
  /** 무서운 손님의 말풍선에 케이크 대신 뜬다 */
  private readonly temperMark: Phaser.GameObjects.Image;
  private flinchUntilMs = 0;
  private shown: Customer | null = null;
  /** 이 자리로 날아오고 있는 케이크와 냉차 수 */
  private incomingItems = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly layout: KitchenLayout,
    private readonly centerX: number,
    maxHearts: number,
  ) {
    super(scene, 0, 0);
    const { top, cakeBottom, heartsTop } = bubblePlace(layout);
    this.bubble = this.addImage(centerX, top).setOrigin(0.5, 0);
    this.temperMark = this.addImage(centerX, cakeBottom)
      .setOrigin(0.5, 1)
      .setTexture(SPRITE_KEYS.temperMark);
    this.icedTea = this.addImage(centerX, cakeBottom)
      .setOrigin(0.5, 1)
      .setTexture(SPRITE_KEYS.icedTea);
    const rowLeft = centeredRowLeft(centerX, maxHearts, HEART.width, HEART.gap);
    this.hearts = Array.from({ length: maxHearts }, (_, i) =>
      this.addImage(rowLeft + i * (HEART.width + HEART.gap), heartsTop).setOrigin(0),
    );
  }

  /** isScared는 무서운 손님이 와 있어서 다른 손님이 겁먹었는지 */
  show(customer: Customer | null, isScared: boolean): void {
    if (this.incomingItems > 0) return;
    const previous = this.shown;
    this.shown = customer;
    this.setVisible(customer !== null);
    if (!customer) return;
    this.showPeople(customer, isScared);
    this.showOrders(customer);
    this.showHearts(customer, previous);
  }

  flinch(): void {
    this.flinchUntilMs = this.scene.time.now + FLINCH.durationMs;
  }

  /** 케이크나 냉차가 날아오는 동안 지금 모습을 그대로 둔다. 닿으면 release를 부른다 */
  hold(): void {
    this.incomingItems += 1;
  }

  release(): void {
    this.incomingItems -= 1;
  }

  /** 화나서 떠난 손님의 마지막 하트. 손님이 자리에서 사라지기 전에 부른다 */
  breakLastHeart(): void {
    if (this.shown) this.breakHearts(0, heartsLeft(this.shown));
  }

  /** 무서운 손님의 하트는 인내심이 아니라 기세라서 불꽃으로 그린다. 다 먹은 손님은 기다릴 것이 없다 */
  private showHearts(customer: Customer, previous: Customer | null): void {
    const isTemper = isScary(customer);
    const count = heartsLeft(customer);
    const [full, empty] = isTemper
      ? [SPRITE_KEYS.temperFull, SPRITE_KEYS.temperEmpty]
      : [SPRITE_KEYS.heartFull, SPRITE_KEYS.heartEmpty];
    this.hearts.forEach((heart, i) =>
      heart.setTexture(i < count ? full : empty).setVisible(customer.owed === null),
    );
    const isSameWait = previous?.id === customer.id && customer.owed === null;
    if (isSameWait && !isTemper) this.breakHearts(count, heartsLeft(previous));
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

  private showPeople(customer: Customer, isScared: boolean): void {
    const { looks } = customer;
    const mood = customerMood(customer, isScared);
    const xs = spreadAround(this.centerX, looks.length, GROUP_STEP);
    while (this.people.length < looks.length) {
      this.people.push(this.addImage(this.centerX, this.layout.counterTop).setOrigin(0.5, 1));
    }
    this.people.forEach((person, i) => {
      const look = looks[i];
      person.setVisible(look !== undefined);
      if (!look) return;
      person.setTexture(SPRITE_KEYS.customer(look, mood));
      this.placePerson(person, xs[i] ?? this.centerX, customer);
    });
  }

  /** 몰래 나가는 사람은 카운터 아래로 내려간 만큼 잘라 낸다 */
  private placePerson(person: Phaser.GameObjects.Image, x: number, customer: Customer): void {
    const nowMs = this.scene.time.now;
    const { counterTop } = this.layout;
    if (!isSneaking(customer)) {
      const isShaking = nowMs < this.flinchUntilMs && isBlinkOn(nowMs, FLINCH.blinkMs);
      person.setCrop().setPosition(x + (isShaking ? FLINCH.offsetPx : 0), counterTop);
      return;
    }
    const sunkPx = Math.round(sneakProgress(customer) * (person.height - SNEAK.visiblePx));
    const sway = isBlinkOn(nowMs, SNEAK.swayMs) ? SNEAK.swayPx : -SNEAK.swayPx;
    person
      .setCrop(0, 0, person.width, person.height - sunkPx)
      .setPosition(x + sway, counterTop + sunkPx);
  }

  private showOrders(customer: Customer): void {
    const { orders, owed, wantsTea } = customer;
    const isAlert = isSneaking(customer);
    const itemCount = orders.length + (wantsTea ? 1 : 0);
    const plain = itemCount > 1 ? SPRITE_KEYS.orderBubbleWide : SPRITE_KEYS.orderBubble;
    this.bubble
      .setTexture(isAlert ? SPRITE_KEYS.alertBubble : plain)
      .setVisible(owed === null || isAlert);
    this.temperMark.setVisible(isScary(customer));
    const xs = spreadAround(this.centerX, itemCount, BUBBLE_ITEM_STEP);
    while (this.cakes.length < orders.length) this.addCake();
    this.cakes.forEach((cake, i) => {
      cake.show(orders[i] ?? null);
      cake.setX(xs[i] ?? this.centerX);
    });
    this.icedTea.setVisible(wantsTea).setX(xs[orders.length] ?? this.centerX);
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
