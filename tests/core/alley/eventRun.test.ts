import { describe, expect, it } from 'vitest';
import { EventRun } from '../../../src/core/alley/eventRun';
import {
  narrate,
  play,
  say,
  type AlleyEvent,
  type AlleyOutcome,
} from '../../../src/data/alley/script';

const ask = say(narrate('물어본다'));
const game = play('run');
const outcome = (label: string | null, text: string): AlleyOutcome => ({
  label,
  steps: [say(narrate(text))],
  gain: null,
  gift: null,
});
const [left, right] = [outcome('왼쪽', '왼쪽으로 갔다'), outcome('오른쪽', '오른쪽으로 갔다')];
const FORKED: AlleyEvent = { opening: [ask], outcomes: [left, right] };

describe('골목에서 벌어지는 일', () => {
  it('고를 것이 없으면 처음부터 끝까지 차례로 이어진다', () => {
    const only = outcome(null, '끝');
    const run = new EventRun({ opening: [ask, game], outcomes: [only] });
    const seen = [];
    while (run.now) {
      seen.push(run.now);
      run.next();
    }
    expect(seen).toEqual([ask, game, ...only.steps]);
    expect(run.outcome).toBe(only);
  });

  it('고를 것이 있으면 고를 때까지 기다렸다가 고른 쪽으로 간다', () => {
    const run = new EventRun(FORKED);
    run.next();
    expect(run.now).toEqual({ kind: 'choose', labels: ['왼쪽', '오른쪽'] });
    expect(run.outcome).toBeNull();
    run.next();
    expect(run.now?.kind).toBe('choose');

    run.choose(1);
    expect(run.now).toEqual(right.steps[0]);
    expect(run.outcome).toBe(right);
    run.next();
    expect(run.now).toBeNull();
  });

  it('고를 차례가 아니거나 없는 것을 고르면 아무 일도 없다', () => {
    const run = new EventRun(FORKED);
    run.choose(0);
    expect(run.now).toBe(ask);
    run.next();
    run.choose(2);
    expect(run.now?.kind).toBe('choose');
  });

  it('결과가 따로 없는 이야기는 받는 것 없이 끝난다', () => {
    const run = new EventRun({ opening: [ask], outcomes: [] });
    run.next();
    expect(run.now).toBeNull();
    expect(run.outcome).toBeNull();
  });

  it('하던 자리에서 이어진다', () => {
    const before = new EventRun(FORKED);
    before.next();
    before.choose(0);
    const after = new EventRun(FORKED, before.position);
    expect(after.now).toEqual(left.steps[0]);
    expect(after.outcome).toBe(left);
  });
});
