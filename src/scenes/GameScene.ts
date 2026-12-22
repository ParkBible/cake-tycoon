import Phaser from 'phaser';
import { Day } from '../core/day';
import { createRng } from '../core/rng';
import { PROTOTYPE_DAY } from '../data/prototype';
import { attachGameDebug } from '../debug/gameDebug';
import { isDebugMode, readSeed } from '../debug/urlOptions';
import { KitchenView } from './game/KitchenView';

/** 문을 닫고 정산 화면으로 넘어가기 전에 마지막 연출을 보여 주는 시간 */
const RESULT_DELAY_MS = 1200;

export class GameScene extends Phaser.Scene {
  private session: { day: Day; view: KitchenView } | null = null;
  private speed = 1;

  constructor() {
    super('Game');
  }

  create(): void {
    const day = new Day(PROTOTYPE_DAY, createRng(readSeed()));
    const restart = () => this.scene.restart();
    this.session = { day, view: new KitchenView(this, day, restart) };
    this.speed = 1;

    this.input.keyboard?.on('keydown-R', restart);
    if (isDebugMode()) {
      attachGameDebug(this, {
        setSpeed: (speed) => (this.speed = speed),
        skipToClosing: () => day.update(day.remainingMs),
      });
    }
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.session) return;
    const { day, view } = this.session;
    day.update(deltaMs * this.speed);

    const events = day.drainEvents();
    view.render(events);
    if (events.some((event) => event.type === 'closed')) {
      this.time.delayedCall(RESULT_DELAY_MS, () => this.scene.start('Result', day.result()));
    }
  }
}
