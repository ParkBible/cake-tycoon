import {
  BORI_PRAISES,
  GREETER_IDS,
  GREETING,
  PRAISES,
  type GreeterId,
  type ShopOutcome,
} from '../../data/alley/praises';
import type { AlleyLine } from '../../data/alley/script';
import { MAX_STARS, isCleared, type Stars } from '../scoring';
import { isBoriFriend } from './happenings';
import type { Journey } from './journey';

// 어제 장사를 본 이웃이 아침에 지나가는 민구에게 거는 말. 걸음을 멈추지 않아도 말풍선으로 들린다

/** 지금 머리 위에 떠 있는 말 */
export interface StreetSpeech {
  /** 말을 건 이웃. 민구가 받아치는 동안에도 그대로다 */
  readonly from: GreeterId;
  readonly line: AlleyLine;
  readonly shownMs: number;
}

/** 새 말풍선이 떴거나, 그 이웃의 이야기가 끝났다 */
export type GreetingEvent =
  | { readonly type: 'spoke'; readonly line: AlleyLine }
  | { readonly type: 'finished'; readonly from: GreeterId };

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

/** 오늘 아침에 그 이웃과 주고받을 어제 장사 이야기. 어제 장사를 안 했거나 이미 들었으면 비어 있다 */
export function greetingFrom(journey: Journey, id: GreeterId): readonly AlleyLine[] {
  const { day, lastStars, morning } = journey;
  if (lastStars === null || morning.greeted.includes(id)) return [];
  // 이야기는 2일차부터 적혀 있다
  const index = day - 2;
  if (id !== 'bori') return PRAISES[id][index]?.[outcomeOf(lastStars)] ?? [];
  if (!isBoriProud(journey)) return [];
  return isBoriFriend(journey) ? BORI_PRAISES.friend : (BORI_PRAISES.stranger[index] ?? []);
}

/** 그 이웃의 어제 장사 이야기를 다 들었다. 같은 아침에 되풀이하지 않는다 */
export function hearGreeting(journey: Journey, id: GreeterId): Journey {
  const { morning } = journey;
  if (morning.greeted.includes(id)) return journey;
  return { ...journey, morning: { ...morning, greeted: [...morning.greeted, id] } };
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

  get speech(): StreetSpeech | null {
    const { now } = this;
    const line = now?.lines[now.index];
    return now && line ? { from: now.from, line, shownMs: now.shownMs } : null;
  }

  /**
   * nearby는 지금 말을 걸 수 있을 만큼 가까운 이웃이고, freeMs는 민구가 다른 일을 시작할 때까지 남은 시간이다.
   * 첫마디도 다 못 듣고 끊길 이야기는 꺼내지 않는다
   */
  update(
    dtMs: number,
    journey: Journey,
    nearby: readonly GreeterId[],
    freeMs = Infinity,
  ): GreetingEvent | null {
    if (this.now) return this.continue(this.now, dtMs);
    this.restMs = Math.max(0, this.restMs - dtMs);
    if (this.restMs > 0) return null;
    for (const from of nearby) {
      const lines = greetingFrom(journey, from);
      const [first] = lines;
      if (!first || showMsOf(first) > freeMs) continue;
      this.now = { from, lines, index: 0, shownMs: 0 };
      return { type: 'spoke', line: first };
    }
    return null;
  }

  /** 민구가 다른 일을 시작해서 말풍선을 거둔다. 끝까지 못 들었으면 다음에 가까이 갈 때 처음부터 다시 한다 */
  interrupt(): void {
    this.now = null;
    this.restMs = GREETING.pauseMs;
  }

  /** 말풍선을 거두고, 말을 건 이웃이 대화에서 이어 할 말을 돌려준다. 듣던 중이면 남은 말만이다 */
  takeOver(journey: Journey, talker: GreeterId | null): readonly AlleyLine[] {
    const { now } = this;
    this.interrupt();
    if (talker === null) return [];
    return now?.from === talker ? now.lines.slice(now.index) : greetingFrom(journey, talker);
  }

  private continue(now: Greeting, dtMs: number): GreetingEvent | null {
    const shownMs = now.shownMs + dtMs;
    if (shownMs < showMsOf(now.lines[now.index])) {
      this.now = { ...now, shownMs };
      return null;
    }
    const index = now.index + 1;
    const line = now.lines[index];
    if (line) {
      this.now = { ...now, index, shownMs: 0 };
      return { type: 'spoke', line };
    }
    this.interrupt();
    return { type: 'finished', from: now.from };
  }
}

function showMsOf(line: AlleyLine | undefined): number {
  const { baseMs, msPerChar } = GREETING.line;
  return baseMs + (line?.text.length ?? 0) * msPerChar;
}
