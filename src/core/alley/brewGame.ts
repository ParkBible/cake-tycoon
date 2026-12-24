import {
  BREW_LIMIT_MS,
  BREW_WISHES,
  TEA_SHADE_ENDS,
  VERDICT_MS,
  type BrewCup,
  type BrewRules,
} from '../../data/alley/brewing';

/** 낸 차가 어땠는지. perfect는 한 번에 맞춘 것, fine은 다시 하거나 기다려서 맞춘 것 */
export type ServedCup = 'perfect' | 'fine';
/** 누르거나 너무 오래 우렸을 때의 결과. weak는 아직 옅어서 더 우리고, bitter는 써서 새로 우린다 */
export type BrewVerdict = ServedCup | 'weak' | 'bitter';
/** deeper는 찻물 빛깔이 한 단계 짙어진 순간 */
export type BrewEvent = 'deeper' | 'bitter';

/** 찻물이 바라는 빛깔이 됐을 때 찻잎을 건진다. 못 맞춰도 다시 우리면 되고, 한 번에 맞춘 잔만 따로 센다 */
export class BrewGame {
  private readonly served: ServedCup[] = [];
  private steeped = 0;
  /** 지금 잔을 한 번이라도 못 맞췄는지 */
  private hasMissed = false;
  private last: { readonly verdict: BrewVerdict; readonly leftMs: number } | null = null;
  private elapsedMs = 0;

  constructor(private readonly rules: BrewRules) {}

  /** 지금 우리는 잔. 손님이 마시는 동안에는 방금 낸 잔이고, 다 냈으면 null */
  get cup(): BrewCup | null {
    const index = this.isSipping ? this.served.length - 1 : this.served.length;
    return this.rules.cups[index] ?? null;
  }

  get servedCups(): readonly ServedCup[] {
    return this.served;
  }

  get cupCount(): number {
    return this.rules.cups.length;
  }

  get perfectCount(): number {
    return this.served.filter((cup) => cup === 'perfect').length;
  }

  /** 우러난 정도. 0에서 1까지 */
  get level(): number {
    return this.steeped;
  }

  /** 찻물이 몇 번째 빛깔인지. 0부터 센다 */
  get shade(): number {
    const shade = TEA_SHADE_ENDS.findIndex((end) => this.steeped < end);
    return shade < 0 ? TEA_SHADE_ENDS.length - 1 : shade;
  }

  /** 지금 잔을 건져야 하는 동안. level이 from부터 to가 되기 전까지다. 다 냈으면 null */
  get target(): { readonly from: number; readonly to: number } | null {
    if (!this.cup) return null;
    const wanted = BREW_WISHES[this.cup.wish];
    return { from: TEA_SHADE_ENDS[wanted - 1] ?? 0, to: TEA_SHADE_ENDS[wanted] ?? 1 };
  }

  /** 방금 누른 것이 어땠는지. 잠깐 보여 주고 나면 null */
  get verdict(): BrewVerdict | null {
    return this.last?.verdict ?? null;
  }

  get isSipping(): boolean {
    return this.verdict === 'perfect' || this.verdict === 'fine';
  }

  get isDone(): boolean {
    return this.served.length === this.cupCount && !this.isSipping;
  }

  /** 찻잎을 건진다. 마시는 중이거나 다 냈으면 아무 일도 없어서 null */
  press(): BrewVerdict | null {
    if (!this.cup || this.isSipping) return null;
    const wanted = BREW_WISHES[this.cup.wish];
    if (this.shade < wanted) {
      this.hasMissed = true;
      return this.judge('weak');
    }
    if (this.shade > wanted) return this.startOver();
    const cup = this.hasMissed ? 'fine' : 'perfect';
    this.served.push(cup);
    this.hasMissed = false;
    return this.judge(cup);
  }

  update(dtMs: number): readonly BrewEvent[] {
    if (this.isDone) return [];
    this.elapsedMs += dtMs;
    if (this.elapsedMs >= BREW_LIMIT_MS) {
      while (this.served.length < this.cupCount) this.served.push('fine');
      this.last = null;
      return [];
    }
    const wasSipping = this.isSipping;
    this.fadeVerdict(dtMs);
    if (wasSipping) {
      if (!this.isSipping) this.steeped = 0;
      return [];
    }
    const { shade } = this;
    this.steeped += dtMs / this.rules.steepMs;
    if (this.steeped >= 1) {
      this.startOver();
      return ['bitter'];
    }
    return this.shade > shade ? ['deeper'] : [];
  }

  private startOver(): BrewVerdict {
    this.hasMissed = true;
    this.steeped = 0;
    return this.judge('bitter');
  }

  private judge(verdict: BrewVerdict): BrewVerdict {
    this.last = { verdict, leftMs: VERDICT_MS };
    return verdict;
  }

  private fadeVerdict(dtMs: number): void {
    if (!this.last) return;
    const leftMs = this.last.leftMs - dtMs;
    this.last = leftMs > 0 ? { ...this.last, leftMs } : null;
  }
}
