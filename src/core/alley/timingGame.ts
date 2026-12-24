import { GAME_LIMIT_MS, type TimingRules } from '../../data/alley/games';

type TimingTarget = TimingRules['targets'][number];

/** 양 끝을 오가는 바늘이 칸 안에 왔을 때 누른다. 빗나가면 다시 누르면 된다 */
export class TimingGame {
  private elapsedMs = 0;
  private hits = 0;

  constructor(private readonly rules: TimingRules) {}

  /** 바늘이 있는 자리. 0에서 1까지 */
  get needle(): number {
    const sweep = (this.elapsedMs / this.rules.sweepMs) % 2;
    return sweep <= 1 ? sweep : 2 - sweep;
  }

  /** 지금 맞힐 칸. 다 맞혔으면 null */
  get target(): TimingTarget | null {
    return this.rules.targets[this.hits] ?? null;
  }

  get hitCount(): number {
    return this.hits;
  }

  get goalCount(): number {
    return this.rules.targets.length;
  }

  get isDone(): boolean {
    return this.target === null;
  }

  /** 맞혔는지 돌려준다 */
  press(): boolean {
    const { target } = this;
    if (!target || Math.abs(this.needle - target.center) > target.width / 2) return false;
    this.hits += 1;
    return true;
  }

  update(dtMs: number): void {
    if (this.isDone) return;
    this.elapsedMs += dtMs;
    if (this.elapsedMs >= GAME_LIMIT_MS) this.hits = this.goalCount;
  }
}
