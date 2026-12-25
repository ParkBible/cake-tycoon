import { describe, expect, it } from 'vitest';
import { EventRun } from '../../../src/core/alley/eventRun';
import {
  ask,
  narrate,
  option,
  play,
  say,
  type AlleyEvent,
  type AlleyOutcome,
} from '../../../src/data/alley/script';

const question = say(narrate('물어본다'));
const game = play('run');
const outcome = (label: string | null, text: string): AlleyOutcome => ({
  label,
  steps: [say(narrate(text))],
  gain: null,
  gift: null,
});
const [left, right] = [outcome('왼쪽', '왼쪽으로 갔다'), outcome('오른쪽', '오른쪽으로 갔다')];
const FORKED: AlleyEvent = { opening: [question], outcomes: [left, right] };

describe('골목에서 벌어지는 일', () => {
  it('고를 것이 없으면 처음부터 끝까지 차례로 이어진다', () => {
    const only = outcome(null, '끝');
    const run = new EventRun({ opening: [question, game], outcomes: [only] });
    const seen = [];
    while (run.now) {
      seen.push(run.now);
      run.next();
    }
    expect(seen).toEqual([question, game, ...only.steps]);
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

  it('이야기 도중에 고르면 고른 대답을 듣고 나서 하던 이야기로 돌아온다', () => {
    const answers = ask(
      option('응', narrate('응이라고 했다')),
      option('아니', narrate('아니라고 했다')),
    );
    const run = new EventRun({ opening: [question, answers, game], outcomes: [] });
    run.next();
    expect(run.now).toEqual({ kind: 'choose', labels: ['응', '아니'] });
    run.next();
    run.choose(2);
    expect(run.now?.kind).toBe('choose');

    run.choose(1);
    expect(run.now).toEqual(say(narrate('아니라고 했다')));
    run.next();
    expect(run.now).toBe(game);
    run.next();
    expect(run.now).toBeNull();
    expect(run.outcome).toBeNull();
  });

  it('고를 차례가 아니거나 없는 것을 고르면 아무 일도 없다', () => {
    const run = new EventRun(FORKED);
    run.choose(0);
    expect(run.now).toBe(question);
    run.next();
    run.choose(2);
    expect(run.now?.kind).toBe('choose');
  });

  it('결과가 따로 없는 이야기는 받는 것 없이 끝난다', () => {
    const run = new EventRun({ opening: [question], outcomes: [] });
    run.next();
    expect(run.now).toBeNull();
    expect(run.outcome).toBeNull();
  });

  it('무엇을 받을지 고르는 차례만 따로 알려 준다', () => {
    const kind: AlleyOutcome = { ...left, gain: 'kindness' };
    const strong: AlleyOutcome = { ...right, gain: 'stamina' };
    const answers = ask(option('응', narrate('응')), option('아니', narrate('아니')));
    const run = new EventRun({ opening: [answers], outcomes: [kind, strong] });
    expect(run.now?.kind).toBe('choose');
    expect(run.isChoosingReward).toBe(false);
    run.choose(0);
    run.next();
    expect(run.isChoosingReward).toBe(true);
    run.choose(0);
    expect(run.isChoosingReward).toBe(false);
  });

  it('부탁을 맡을지 미룰지도 직접 고르는 차례다', () => {
    const promise: AlleyOutcome = { ...left, gain: null, gift: null, favor: 'empty-chairs' };
    const later: AlleyOutcome = { ...right, gain: null, gift: null };
    const run = new EventRun({ opening: [question], outcomes: [promise, later] });
    run.next();
    expect(run.isChoosingReward).toBe(true);
  });

  it('어느 쪽이든 받는 것이 같으면 무엇을 받을지 고르는 차례가 아니다', () => {
    const run = new EventRun(FORKED);
    run.next();
    expect(run.now?.kind).toBe('choose');
    expect(run.isChoosingReward).toBe(false);
  });
});
