import { GAME_LIMIT_MS, type PushRules } from '../../data/alley/games';

/** 연달아 눌러서 힘을 모은다. 쉬면 조금씩 빠지지만 처음 아래로는 내려가지 않는다 */
export class PushGame {
  private power = 0;
  private elapsedMs = 0;

  constructor(private readonly rules: PushRules) {}

  /** 0에서 1까지 */
  get progress(): number {
    return this.power;
  }

  get isDone(): boolean {
    return this.power >= 1;
  }

  push(): void {
    this.power = Math.min(1, this.power + this.rules.perPush);
  }

  update(dtMs: number): void {
    if (this.isDone) return;
    this.elapsedMs += dtMs;
    this.power =
      this.elapsedMs >= GAME_LIMIT_MS
        ? 1
        : Math.max(0, this.power - (this.rules.drainPerSec * dtMs) / 1000);
  }
}
