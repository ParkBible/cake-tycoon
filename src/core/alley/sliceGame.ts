import type { Berry, Cut, Direction, SliceRules } from '../../data/alley/prep';

/** 딸기가 썰린 순간 */
export type SliceEvent = Cut;

/** 도마에 굴러온 딸기를 꼭지에서 뾰족한 끝 쪽으로 긋는다. 예쁘게 썬 만큼 별을 받는다 */
export class SliceGame {
  private readonly cuts: Cut[] = [];
  private waitedMs = 0;
  /** 방금 썬 딸기를 보여 주는 시간 */
  private revealMs = 0;
  private events: SliceEvent[] = [];

  constructor(private readonly rules: SliceRules) {}

  slice(direction: Direction): void {
    const { berry } = this;
    if (!berry || this.isRevealing) return;
    this.cut(direction === berry.tip ? 'sliced' : 'crooked');
  }

  /** 도마에 놓인 딸기. 썬 직후에는 방금 썬 것이고, 다 썰었으면 null */
  get berry(): Berry | null {
    const index = this.isRevealing ? this.cuts.length - 1 : this.cuts.length;
    return this.rules.berries[index] ?? null;
  }

  /** 도마에 놓인 딸기를 어떻게 썰었는지. 아직 안 썰었으면 null */
  get lastCut(): Cut | null {
    return this.isRevealing ? (this.cuts.at(-1) ?? null) : null;
  }

  /** 딸기가 기다려 주는 시간이 얼마나 남았는지. 1에서 0까지 */
  get patience(): number {
    const { berry } = this;
    if (!berry || this.isRevealing) return 0;
    return Math.max(0, 1 - this.waitedMs / berry.waitMs);
  }

  get cutCount(): number {
    return this.cuts.length;
  }

  get berryCount(): number {
    return this.rules.berries.length;
  }

  /** 받을 수 있는 별의 수 */
  get starCount(): number {
    return Math.floor(this.berryCount / this.rules.berriesPerStar);
  }

  get stars(): number {
    const pretty = this.cuts.filter((cut) => cut === 'sliced').length;
    return Math.floor(pretty / this.rules.berriesPerStar);
  }

  get isDone(): boolean {
    return this.cuts.length === this.berryCount && !this.isRevealing;
  }

  update(dtMs: number): readonly SliceEvent[] {
    if (this.isRevealing) this.revealMs = Math.max(0, this.revealMs - dtMs);
    else if (this.berry) {
      this.waitedMs += dtMs;
      if (this.waitedMs >= this.berry.waitMs) this.cut('crooked');
    }
    const { events } = this;
    this.events = [];
    return events;
  }

  private get isRevealing(): boolean {
    return this.revealMs > 0;
  }

  private cut(cut: Cut): void {
    this.cuts.push(cut);
    this.events.push(cut);
    this.waitedMs = 0;
    this.revealMs = this.rules.revealMs;
  }
}
