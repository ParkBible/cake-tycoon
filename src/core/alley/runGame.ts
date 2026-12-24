import type { RunRules } from '../../data/alley/games';
import { hopHeight } from './hop';
import type { Heading } from './walker';

/** 골목을 달리며 물웅덩이를 뛰어넘는다. 밟아도 잠깐 느려질 뿐 끝까지 간다 */
export class RunGame {
  readonly heading: Heading;
  readonly puddles: readonly number[];
  private currentX: number;
  /** 뛰어오른 지 얼마나 됐는지. 땅에 있으면 null */
  private airMs: number | null = null;
  private slowMs = 0;
  private readonly splashed = new Set<number>();

  constructor(
    private readonly rules: RunRules,
    day: number,
  ) {
    const { fromX, toX, puddlesByDay } = rules;
    this.currentX = fromX;
    this.heading = toX > fromX ? 1 : -1;
    this.puddles = puddlesByDay[(day - 1) % puddlesByDay.length] ?? [];
  }

  get x(): number {
    return this.currentX;
  }

  /** 땅에서 뜬 높이 */
  get height(): number {
    if (this.airMs === null) return 0;
    return hopHeight(this.airMs / this.rules.jumpMs, this.rules.jumpHeight);
  }

  get isSlowed(): boolean {
    return this.slowMs > 0;
  }

  get splashCount(): number {
    return this.splashed.size;
  }

  get isDone(): boolean {
    return this.currentX === this.rules.toX;
  }

  /** 뛰어올랐는지 돌려준다. 떠 있는 동안에는 다시 못 뛴다 */
  jump(): boolean {
    if (this.airMs !== null || this.isDone) return false;
    this.airMs = 0;
    return true;
  }

  /** 이번에 웅덩이를 밟았는지 돌려준다 */
  update(dtMs: number): boolean {
    if (this.isDone) return false;
    const { toX, speedPxPerSec, jumpMs, splash } = this.rules;
    const speed = speedPxPerSec * (this.isSlowed ? splash.speedScale : 1);
    const stride = (speed * dtMs) / 1000;
    const isArriving = Math.abs(toX - this.currentX) <= stride;
    this.currentX = isArriving ? toX : this.currentX + this.heading * stride;
    this.slowMs = Math.max(0, this.slowMs - dtMs);
    if (this.airMs !== null) {
      this.airMs += dtMs;
      if (this.airMs >= jumpMs) this.airMs = null;
    }
    return this.stepInPuddle();
  }

  private stepInPuddle(): boolean {
    if (this.airMs !== null) return false;
    const { puddleWidth, splash } = this.rules;
    const puddle = this.puddles.find((x) => Math.abs(x - this.currentX) <= puddleWidth / 2);
    if (puddle === undefined || this.splashed.has(puddle)) return false;
    this.splashed.add(puddle);
    this.slowMs = splash.durationMs;
    return true;
  }
}
