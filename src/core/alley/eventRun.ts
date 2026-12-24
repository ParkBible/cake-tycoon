import type { AlleyEvent, AlleyOutcome, AlleyStep } from '../../data/alley/script';

/** 지금 벌어지는 일. 고를 차례면 버튼에 적을 말들이 있다 */
export type AlleyMoment =
  AlleyStep | { readonly kind: 'choose'; readonly labels: readonly string[] };

/** 어디까지 했는지. 화면을 돌려서 새로 만들 때 이어서 하려고 따로 꺼낼 수 있게 둔다 */
export interface EventPosition {
  /** 0부터 센다 */
  readonly momentIndex: number;
  /** 고른 것의 번호. 아직 안 골랐으면 null */
  readonly choice: number | null;
}

export const EVENT_START: EventPosition = { momentIndex: 0, choice: null };

/** 골목에서 벌어지는 일 하나를 차례대로 짚어 간다. 얼마나 걸리는지는 모르고, 다 됐다고 알려 주면 다음으로 넘어간다 */
export class EventRun {
  private place: EventPosition;

  constructor(
    private readonly event: AlleyEvent,
    position = EVENT_START,
  ) {
    this.place = position;
  }

  get position(): EventPosition {
    return this.place;
  }

  /** 다 끝났으면 null */
  get now(): AlleyMoment | null {
    return this.moments[this.place.momentIndex] ?? null;
  }

  /** 이 일의 결과. 고를 것이 남았거나 결과가 따로 없는 이야기면 null */
  get outcome(): AlleyOutcome | null {
    const { outcomes } = this.event;
    const index = outcomes.length > 1 ? this.place.choice : 0;
    return index === null ? null : (outcomes[index] ?? null);
  }

  /** 지금 하던 것을 마쳤다. 고를 차례에는 고르기 전까지 넘어가지 않는다 */
  next(): void {
    if (this.now === null || this.now.kind === 'choose') return;
    this.place = { ...this.place, momentIndex: this.place.momentIndex + 1 };
  }

  choose(choice: number): void {
    if (this.now?.kind !== 'choose' || !this.event.outcomes[choice]) return;
    this.place = { momentIndex: this.place.momentIndex + 1, choice };
  }

  private get moments(): readonly AlleyMoment[] {
    const { opening, outcomes } = this.event;
    const chosen = this.outcome?.steps ?? [];
    if (outcomes.length <= 1) return [...opening, ...chosen];
    const labels = outcomes.map(({ label }) => label ?? '');
    return [...opening, { kind: 'choose', labels }, ...chosen];
  }
}
