import { describe, expect, it } from 'vitest';
import {
  Greetings,
  asGreeter,
  greetingFrom,
  isBoriProud,
  outcomeOf,
  type GreeterId,
} from '../../../src/core/alley/greetings';
import { NEW_JOURNEY, type Journey } from '../../../src/core/alley/journey';
import type { Stars } from '../../../src/core/scoring';
import { BORI_PRAISES, GREETING, PRAISER_IDS, PRAISES } from '../../../src/data/alley/praises';

const STEP_MS = 100;
/** 말을 다 주고받고 쉬기까지 하고도 남는 시간 */
const LONG_MS = 30_000;

const morningAfter = (lastStars: Stars | null, day = 2): Journey => ({
  ...NEW_JOURNEY,
  day,
  lastStars,
});
const proud = morningAfter(3);

/** ms 동안 그 이웃들 곁에 있으면서 새로 뜬 말을 차례로 모은다 */
function hear(
  greetings: Greetings,
  nearby: readonly GreeterId[],
  { ms = LONG_MS, journey = proud } = {},
): string[] {
  const heard: string[] = [];
  for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) {
    const line = greetings.update(STEP_MS, journey, nearby);
    if (line) heard.push(line.text);
  }
  return heard;
}
const textsOf = (journey: Journey, id: GreeterId) =>
  greetingFrom(journey, id).map(({ text }) => text);

describe('어제 장사 이야기', () => {
  it('별을 못 땄는지, 땄는지, 셋 다 땄는지에 따라 하는 말이 다르다', () => {
    expect([outcomeOf(0), outcomeOf(1), outcomeOf(2), outcomeOf(3)]).toEqual([
      'missed',
      'met',
      'met',
      'best',
    ]);
    for (const id of PRAISER_IDS) {
      const [secondDay] = PRAISES[id];
      expect(greetingFrom(morningAfter(0), id)).toBe(secondDay?.missed);
      expect(greetingFrom(morningAfter(2), id)).toBe(secondDay?.met);
      expect(greetingFrom(morningAfter(3), id)).toBe(secondDay?.best);
    }
  });

  it('어제 장사를 안 했으면 아무도 말을 꺼내지 않는다', () => {
    for (const id of PRAISER_IDS) {
      expect(greetingFrom(morningAfter(null), id)).toEqual([]);
      expect(greetingFrom(morningAfter(3, 1), id)).toEqual([]);
    }
  });

  it('보리는 별 셋을 다 땄을 때만 반기고, 친해지기 전과 뒤가 다르다', () => {
    expect(isBoriProud(morningAfter(3))).toBe(true);
    expect(isBoriProud(morningAfter(2))).toBe(false);
    expect(isBoriProud(morningAfter(null))).toBe(false);
    expect(greetingFrom(morningAfter(2), 'bori')).toEqual([]);
    expect(greetingFrom(proud, 'bori')).toBe(BORI_PRAISES.stranger[0]);
    expect(greetingFrom(morningAfter(3, 3), 'bori')).toBe(BORI_PRAISES.stranger[1]);
    expect(greetingFrom({ ...proud, doneErrands: ['bori'] }, 'bori')).toBe(BORI_PRAISES.friend);
  });

  it('어제 장사 이야기를 하는 이웃만 알아본다', () => {
    expect(asGreeter('deokbae')).toBe('deokbae');
    expect(asGreeter('bori')).toBe('bori');
    expect(asGreeter('sundeok')).toBeNull();
    expect(asGreeter(null)).toBeNull();
  });
});

describe('걸어가며 듣는 말풍선', () => {
  it('잠깐 쉬었다가 말을 걸고, 긴 말일수록 오래 떠 있다가 다음 말로 넘어간다', () => {
    const greetings = new Greetings();
    expect(hear(greetings, ['deokbae'], { ms: GREETING.pauseMs - STEP_MS })).toEqual([]);
    expect(greetings.speech).toBeNull();

    const [first, second] = greetingFrom(proud, 'deokbae');
    expect(greetings.update(STEP_MS, proud, ['deokbae'])).toBe(first);
    expect(greetings.speech).toEqual({ line: first, shownMs: 0 });

    const showMs = GREETING.line.baseMs + (first?.text.length ?? 0) * GREETING.line.msPerChar;
    expect(greetings.update(showMs - 1, proud, [])).toBeNull();
    expect(greetings.speech).toEqual({ line: first, shownMs: showMs - 1 });
    expect(greetings.update(1, proud, [])).toBe(second);
  });

  it('말을 꺼내면 지나쳐 가도 끝까지 하고, 같은 아침에 되풀이하지 않는다', () => {
    const greetings = new Greetings();
    const opening = hear(greetings, ['deokbae'], { ms: GREETING.pauseMs });
    const rest = hear(greetings, []);
    expect([...opening, ...rest]).toEqual(textsOf(proud, 'deokbae'));
    expect(greetings.speech).toBeNull();
    expect(hear(greetings, ['deokbae'])).toEqual([]);
  });

  it('여럿이 가까이 있어도 한 사람씩 차례로 말한다', () => {
    expect(hear(new Greetings(), ['saemi', 'deokbae'])).toEqual([
      ...textsOf(proud, 'saemi'),
      ...textsOf(proud, 'deokbae'),
    ]);
  });

  it('할 말이 없는 이웃은 건너뛴다', () => {
    const journey = morningAfter(2);
    expect(hear(new Greetings(), ['bori', 'deokbae'], { journey })).toEqual(
      textsOf(journey, 'deokbae'),
    );
  });

  it('듣던 이웃에게 말을 걸면 남은 말을 대화로 이어서 하고, 다시 꺼내지 않는다', () => {
    const greetings = new Greetings();
    hear(greetings, ['deokbae'], { ms: GREETING.pauseMs });
    greetings.update(10_000, proud, []);
    expect(greetings.stopFor(proud, 'deokbae')).toEqual(greetingFrom(proud, 'deokbae').slice(1));
    expect(greetings.speech).toBeNull();
    expect(greetings.stopFor(proud, 'deokbae')).toEqual([]);
    expect(hear(greetings, ['deokbae'])).toEqual([]);
  });

  it('아직 말을 안 꺼낸 이웃에게 먼저 말을 걸면 처음부터 대화로 한다', () => {
    const greetings = new Greetings();
    expect(greetings.stopFor(proud, 'saemi')).toEqual(greetingFrom(proud, 'saemi'));
    expect(hear(greetings, ['saemi'])).toEqual([]);
  });

  it('듣다가 다른 일을 시작하면 거두고, 다음에 가까이 가면 처음부터 다시 한다', () => {
    const greetings = new Greetings();
    hear(greetings, ['deokbae'], { ms: GREETING.pauseMs });
    expect(greetings.stopFor(proud, null)).toEqual([]);
    expect(greetings.speech).toBeNull();
    expect(hear(greetings, ['deokbae'])).toEqual(textsOf(proud, 'deokbae'));
  });
});
