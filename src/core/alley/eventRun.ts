import type { AlleyEvent, AlleyOutcome, AlleyStep } from '../../data/alley/script';

/** 지금 벌어지는 일. 고를 차례면 버튼에 적을 말들이 있다 */
export type AlleyMoment =
  | Exclude<AlleyStep, { readonly kind: 'ask' }>
  | { readonly kind: 'choose'; readonly labels: readonly string[] };

/** 골목에서 벌어지는 일 하나를 차례대로 짚어 간다. 얼마나 걸리는지는 모르고, 다 됐다고 알려 주면 다음으로 넘어간다 */
export class EventRun {
  /** 앞으로 할 것. 고르면 고른 쪽의 이야기가 끼어든다 */
  private steps: readonly AlleyStep[];
  private chosen: AlleyOutcome | null;

  constructor(private readonly event: AlleyEvent) {
    const { opening, outcomes } = event;
    this.chosen = outcomes.length === 1 ? (outcomes[0] ?? null) : null;
    this.steps = [...opening, ...(this.chosen?.steps ?? [])];
  }

  /** 다 끝났으면 null */
  get now(): AlleyMoment | null {
    const [step] = this.steps;
    if (step?.kind === 'ask')
      return { kind: 'choose', labels: step.options.map(({ label }) => label) };
    if (step) return step;
    if (!this.isOutcomeOpen) return null;
    return { kind: 'choose', labels: this.event.outcomes.map(({ label }) => label ?? '') };
  }

  /** 이 일의 결과. 고를 것이 남았거나 결과가 따로 없는 이야기면 null */
  get outcome(): AlleyOutcome | null {
    return this.chosen;
  }

  /** 무엇을 받을지, 부탁을 맡을지 고르는 차례인지. 대답만 달라지거나 어느 쪽이든 같은 것을 받는 고르기는 치지 않는다 */
  get isChoosingReward(): boolean {
    if (this.steps.length > 0 || !this.isOutcomeOpen) return false;
    const [first, ...others] = this.event.outcomes;
    return others.some(({ gain, gift, favor }) => {
      return gain !== first?.gain || gift !== first.gift || favor !== first.favor;
    });
  }

  /** 지금 하던 것을 마쳤다. 고를 차례에는 고르기 전까지 넘어가지 않는다 */
  next(): void {
    const [step, ...rest] = this.steps;
    if (step && step.kind !== 'ask') this.steps = rest;
  }

  choose(choice: number): void {
    const [step, ...rest] = this.steps;
    if (step?.kind === 'ask') {
      const option = step.options[choice];
      if (option) this.steps = [...option.steps, ...rest];
      return;
    }
    if (step || !this.isOutcomeOpen) return;
    this.chosen = this.event.outcomes[choice] ?? null;
    this.steps = this.chosen?.steps ?? [];
  }

  /** 여러 결과 가운데 하나를 아직 안 골랐는지 */
  private get isOutcomeOpen(): boolean {
    return this.event.outcomes.length > 1 && this.chosen === null;
  }
}
