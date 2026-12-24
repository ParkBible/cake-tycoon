import type { WhiskPace, WhiskRules } from '../../data/alley/prep';

/** thickened는 크림이 한 단계 되직해진 순간, spattered는 너무 빨리 저어서 튄 순간, whisked는 한 바퀴 저은 순간 */
export type WhiskEvent = 'thickened' | 'spattered' | 'whisked';

const MS_PER_SEC = 1000;

/** 거품기를 돌려 알맞은 빠르기를 지키면 크림이 되직해진다. 안 튀게 저은 단계마다 별이 하나 */
export class WhiskGame {
  /** 끝낸 단계마다 한 번도 안 튀었는지 */
  private readonly stages: boolean[] = [];
  /** 화면에서 저은 만큼. 다음 update에서 빠르기로 바뀐다 */
  private turnsToApply = 0;
  /** 저은 바퀴 수와 빠르기. 반대쪽으로 돌리면 줄어든다 */
  private turned = 0;
  private speed = 0;
  private stirredMs = 0;
  private hastyMs = 0;
  private wipingMs = 0;
  private hasSpattered = false;
  private elapsedMs = 0;

  constructor(
    private readonly rules: WhiskRules,
    private readonly limitMs: number,
  ) {}

  /** 거품기를 돌린다. 어느 쪽으로 돌려도 되지만(반대쪽은 음수), 오락가락하면 서로 지워진다 */
  stir(turns: number): void {
    this.turnsToApply += turns;
  }

  /** 1초에 도는 바퀴 수 */
  get turnsPerSec(): number {
    return Math.abs(this.speed);
  }

  /** 거품기가 지금까지 돈 바퀴 수. 반대쪽으로 돌았으면 음수다 */
  get turns(): number {
    return this.turned;
  }

  /** 지금 단계에서 지켜야 하는 빠르기. 다 저었으면 null */
  get pace(): WhiskPace | null {
    return this.rules.paces[this.thickness] ?? null;
  }

  /** 몇 단계나 되직해졌는지 */
  get thickness(): number {
    return this.stages.length;
  }

  get stageCount(): number {
    return this.rules.paces.length;
  }

  /** 지금 단계를 얼마나 저었는지. 0에서 1까지 */
  get progress(): number {
    return Math.min(1, this.stirredMs / this.rules.stageMs);
  }

  /** 단계마다 별을 받았는지. 아직 안 끝난 단계는 없다 */
  get cleanStages(): readonly boolean[] {
    return this.stages;
  }

  /** 튄 크림을 닦는 중인지 */
  get isWiping(): boolean {
    return this.wipingMs > 0;
  }

  get stars(): number {
    return this.stages.filter((isClean) => isClean).length;
  }

  get isDone(): boolean {
    return this.pace === null;
  }

  update(dtMs: number): readonly WhiskEvent[] {
    const turns = this.turnsToApply;
    this.turnsToApply = 0;
    if (this.isDone || dtMs <= 0) return [];
    this.elapsedMs += dtMs;
    if (this.elapsedMs >= this.limitMs) {
      while (!this.isDone) this.stages.push(false);
      return [];
    }
    if (this.isWiping) {
      this.wipingMs = Math.max(0, this.wipingMs - dtMs);
      return [];
    }
    return [...this.turnBy(turns, dtMs), ...this.thicken(dtMs)];
  }

  private turnBy(turns: number, dtMs: number): readonly WhiskEvent[] {
    const handSpeed = (turns / dtMs) * MS_PER_SEC;
    this.speed += (handSpeed - this.speed) * (1 - Math.exp(-dtMs / this.rules.followMs));
    const before = Math.floor(this.turned);
    this.turned += (this.speed * dtMs) / MS_PER_SEC;
    return Math.floor(this.turned) !== before ? ['whisked'] : [];
  }

  private thicken(dtMs: number): readonly WhiskEvent[] {
    const { pace, rules, turnsPerSec: speed } = this;
    if (!pace) return [];
    this.hastyMs = speed > pace.max ? this.hastyMs + dtMs : 0;
    if (this.hastyMs >= rules.graceMs) {
      this.hastyMs = 0;
      this.speed = 0;
      this.wipingMs = rules.wipeMs;
      this.hasSpattered = true;
      return ['spattered'];
    }
    if (speed < pace.min || speed > pace.max) return [];
    this.stirredMs += dtMs;
    if (this.stirredMs < rules.stageMs) return [];
    this.stages.push(!this.hasSpattered);
    this.stirredMs = 0;
    this.hasSpattered = false;
    return ['thickened'];
  }
}
