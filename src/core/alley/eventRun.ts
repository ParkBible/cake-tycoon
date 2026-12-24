import type { AlleyEvent, AlleyOutcome, AlleyStep } from '../../data/alley/script';

/** 지금 벌어지는 일. 고를 차례면 버튼에 적을 말들이 있다 */
export type AlleyMoment =
  AlleyStep | { readonly kind: 'choose'; readonly labels: readonly string[] };

/** 골목에서 벌어지는 일 하나를 차례대로 짚어 간다. 얼마나 걸리는지는 모르고, 다 됐다고 알려 주면 다음으로 넘어간다 */
export class EventRun {
  private index = 0;
  /** 고른 것의 번호. 아직 안 골랐으면 null */
  private choice: number | null = null;

  constructor(private readonly event: AlleyEvent) {}

  /** 몇 번째 차례인지. 0부터 센다 */
  get momentIndex(): number {
    return this.index;
  }

  /** 다 끝났으면 null */
  get now(): AlleyMoment | null {
    return this.moments[this.index] ?? null;
  }

  /** 이 일의 결과. 고를 것이 남았거나 결과가 따로 없는 이야기면 null */
  get outcome(): AlleyOutcome | null {
    const { outcomes } = this.event;
    const index = outcomes.length > 1 ? this.choice : 0;
    return index === null ? null : (outcomes[index] ?? null);
  }

  /** 지금 하던 것을 마쳤다. 고를 차례에는 고르기 전까지 넘어가지 않는다 */
  next(): void {
    if (this.now === null || this.now.kind === 'choose') return;
    this.index += 1;
  }

  choose(choice: number): void {
    if (this.now?.kind !== 'choose' || !this.event.outcomes[choice]) return;
    this.choice = choice;
    this.index += 1;
  }

  private get moments(): readonly AlleyMoment[] {
    const { opening, outcomes } = this.event;
    const chosen = this.outcome?.steps ?? [];
    if (outcomes.length <= 1) return [...opening, ...chosen];
    const labels = outcomes.map(({ label }) => label ?? '');
    return [...opening, { kind: 'choose', labels }, ...chosen];
  }
}
