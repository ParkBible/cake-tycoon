import {
  BORI_PRAISES,
  GREETING,
  PRAISER_IDS,
  PRAISES,
  type PraiserId,
  type ShopOutcome,
} from '../../data/alley/praises';
import type { AlleyLine } from '../../data/alley/script';
import { MAX_STARS, isCleared, type Stars } from '../scoring';
import type { Journey } from './journey';

// 어제 장사를 본 이웃이 아침에 지나가는 민구에게 거는 말. 걸음을 멈추지 않아도 말풍선으로 들린다

export const GREETER_IDS = [...PRAISER_IDS, 'bori'] as const;
export type GreeterId = PraiserId | 'bori';

/** 지금 머리 위에 떠 있는 말 */
export interface StreetSpeech {
  readonly line: AlleyLine;
  readonly shownMs: number;
}

export function asGreeter(person: string | null): GreeterId | null {
  return GREETER_IDS.find((id) => id === person) ?? null;
}

export function outcomeOf(stars: Stars): ShopOutcome {
  if (stars === MAX_STARS) return 'best';
  return isCleared(stars) ? 'met' : 'missed';
}

/** 어제 별 셋을 다 땄는지. 보리는 말 대신 꼬리로 안다 */
export function isBoriProud({ lastStars }: Pick<Journey, 'lastStars'>): boolean {
  return lastStars !== null && outcomeOf(lastStars) === 'best';
}

/** 오늘 아침에 그 이웃과 주고받을 어제 장사 이야기. 어제 장사를 안 했거나 할 말이 없으면 비어 있다 */
export function greetingFrom(
  { day, lastStars, doneErrands }: Pick<Journey, 'day' | 'lastStars' | 'doneErrands'>,
  id: GreeterId,
): readonly AlleyLine[] {
  if (lastStars === null) return [];
  // 이야기는 2일차부터 적혀 있다
  const index = day - 2;
  if (id !== 'bori') return PRAISES[id][index]?.[outcomeOf(lastStars)] ?? [];
  if (!isBoriProud({ lastStars })) return [];
  return doneErrands.includes('bori') ? BORI_PRAISES.friend : (BORI_PRAISES.stranger[index] ?? []);
}

interface Greeting {
  readonly from: GreeterId;
  readonly lines: readonly AlleyLine[];
  readonly index: number;
  readonly shownMs: number;
}

/** 누가 언제 말을 걸고, 말풍선이 언제 다음 말로 넘어가는지. 한 번에 한 사람하고만 이야기한다 */
export class Greetings {
  private now: Greeting | null = null;
  private restMs: number = GREETING.pauseMs;
  /** 끝까지 들었거나 대화창에서 이어 들은 사람 */
  private readonly heard = new Set<GreeterId>();

  get speech(): StreetSpeech | null {
    const line = this.now?.lines[this.now.index];
    return line && this.now ? { line, shownMs: this.now.shownMs } : null;
  }

  /** nearby는 지금 말을 걸 수 있을 만큼 가까운 이웃. 새 말풍선이 떴으면 그 말을 돌려준다 */
  update(dtMs: number, journey: Journey, nearby: readonly GreeterId[]): AlleyLine | null {
    if (this.now) return this.continue(this.now, dtMs);
    this.restMs = Math.max(0, this.restMs - dtMs);
    if (this.restMs > 0) return null;
    for (const from of nearby) {
      if (this.heard.has(from)) continue;
      const lines = greetingFrom(journey, from);
      const [first] = lines;
      if (!first) continue;
      this.now = { from, lines, index: 0, shownMs: 0 };
      return first;
    }
    return null;
  }

  /**
   * 민구가 다른 일을 시작하면 말풍선을 거둔다. 끝까지 못 들었으면 다음에 가까이 갈 때 처음부터 다시 한다.
   * 말을 건 상대가 아직 할 말이 남은 이웃이면 남은 말을 돌려주고, 대화는 그 말로 시작한다
   */
  stopFor(journey: Journey, talker: GreeterId | null): readonly AlleyLine[] {
    const { now } = this;
    this.now = null;
    this.restMs = GREETING.pauseMs;
    if (talker === null || this.heard.has(talker)) return [];
    this.heard.add(talker);
    return now?.from === talker ? now.lines.slice(now.index) : greetingFrom(journey, talker);
  }

  private continue(now: Greeting, dtMs: number): AlleyLine | null {
    const shownMs = now.shownMs + dtMs;
    if (shownMs < showMsOf(now.lines[now.index])) {
      this.now = { ...now, shownMs };
      return null;
    }
    const index = now.index + 1;
    const next = now.lines[index];
    if (next) {
      this.now = { ...now, index, shownMs: 0 };
      return next;
    }
    this.heard.add(now.from);
    this.now = null;
    this.restMs = GREETING.pauseMs;
    return null;
  }
}

function showMsOf(line: AlleyLine | undefined): number {
  const { baseMs, msPerChar } = GREETING.line;
  return baseMs + (line?.text.length ?? 0) * msPerChar;
}
