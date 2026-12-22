import Phaser from 'phaser';
import { Day } from '../core/day';
import { createRng } from '../core/rng';
import { PROTOTYPE_DAY } from '../data/prototype';
import { readSeed } from '../debug/urlOptions';
import { KitchenView } from './game/KitchenView';

export class GameScene extends Phaser.Scene {
  private session: { day: Day; view: KitchenView } | null = null;

  constructor() {
    super('Game');
  }

  create(): void {
    const day = new Day(PROTOTYPE_DAY, createRng(readSeed()));
    const restart = () => this.scene.restart();
    this.session = { day, view: new KitchenView(this, day, restart) };

    this.input.keyboard?.on('keydown-R', restart);
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.session) return;
    const { day, view } = this.session;
    day.update(deltaMs);
    view.render(day.drainEvents());
  }
}
