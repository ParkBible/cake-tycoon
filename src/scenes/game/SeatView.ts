import Phaser from 'phaser';
import { heartsLeft, type Customer } from '../../core/customer';
import { spreadAround } from '../../ui/rect';
import { CakeView } from './CakeView';
import { BUBBLE } from './layout';
import { drawCustomer } from './placeholderArt';

/** 말풍선 아래 테두리에서 주문 케이크 바닥까지 */
const BUBBLE_CAKE_MARGIN = 6;

/** 손님 자리 하나. 주문 말풍선과 손님, 인내심 하트 */
export class SeatView extends Phaser.GameObjects.Container {
  private readonly person: Phaser.GameObjects.Graphics;
  /** 말풍선 속 케이크. 주문이 늘어나는 만큼 만들어 두고 다시 쓴다 */
  private readonly cakes: CakeView[] = [];

  constructor(
    scene: Phaser.Scene,
    private readonly centerX: number,
    private readonly maxHearts: number,
  ) {
    super(scene, 0, 0);
    this.person = new Phaser.GameObjects.Graphics(scene);
    this.add(this.person);
  }

  show(customer: Customer | null): void {
    this.setVisible(customer !== null);
    if (!customer) return;
    this.person.clear();
    drawCustomer(this.person, customer, this.centerX, heartsLeft(customer), this.maxHearts);

    const { orders } = customer;
    const cakeXs = spreadAround(this.centerX, orders.length, BUBBLE.cakeStep);
    while (this.cakes.length < orders.length) this.addCake();
    this.cakes.forEach((cake, i) => {
      cake.show(orders[i] ?? null);
      cake.setX(cakeXs[i] ?? this.centerX);
    });
  }

  private addCake(): void {
    const bottom = BUBBLE.top + BUBBLE.height - BUBBLE_CAKE_MARGIN;
    const cake = new CakeView(this.scene, this.centerX, bottom);
    this.cakes.push(cake);
    this.add(cake);
  }
}
