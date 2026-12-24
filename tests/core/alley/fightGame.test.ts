import { describe, expect, it } from 'vitest';
import { FightGame, type FightEvent } from '../../../src/core/alley/fightGame';
import { GANG_IDS } from '../../../src/data/alley/cast';
import { DODGE_FOR, FIGHT, FIGHTS, type FightRules } from '../../../src/data/alley/fights';

const TICK_MS = 10;
const RULES: FightRules = {
  isCoached: false,
  windupMs: 600,
  openingMs: 1000,
  rounds: [['high'], ['low', 'high']],
};

/** 그 단계가 될 때까지 가만히 기다린다 */
function waitFor(game: FightGame, kind: FightGame['phase']['kind']): FightEvent[] {
  const events: FightEvent[] = [];
  for (let ms = 0; ms < 60_000; ms += TICK_MS) {
    if (game.phase.kind === kind) return events;
    events.push(...game.update(TICK_MS));
  }
  throw new Error(`${kind}이(가) 되지 않는다`);
}

function run(game: FightGame, ms: number): void {
  for (let elapsed = 0; elapsed < ms; elapsed += TICK_MS) game.update(TICK_MS);
}

/** 덤비려는 것을 보고 reactionMs 뒤에 알맞게 한 번 피하고, 빈틈에 딱밤을 놓는다 */
function fightWell(game: FightGame, reactionMs: number): number {
  let elapsedMs = 0;
  let seenMs = 0;
  let seen = game.phase;
  while (!game.isDone && elapsedMs < 120_000) {
    if (game.phase !== seen) {
      seen = game.phase;
      seenMs = 0;
    }
    if (seenMs === reactionMs) {
      if (seen.kind === 'windup') game.tryDodge(DODGE_FOR[seen.height]);
      if (seen.kind === 'opening') game.tryFlick();
    }
    game.update(TICK_MS);
    seenMs += TICK_MS;
    elapsedMs += TICK_MS;
  }
  return elapsedMs;
}

describe('피하고 딱밤을 놓는 싸움', () => {
  it('주먹은 숙여서, 발은 뛰어서 피하고, 다 피하면 빈틈이 생긴다', () => {
    const game = new FightGame(RULES);
    waitFor(game, 'windup');
    expect(game.phase).toEqual({ kind: 'windup', height: 'high' });
    run(game, 200);
    expect(game.tryDodge('duck')).toBe(true);
    expect(waitFor(game, 'opening')).toEqual(['dodged']);
    expect(game.tryFlick()).toBe(true);
    expect(game.hitCount).toBe(1);

    waitFor(game, 'windup');
    expect(game.phase).toEqual({ kind: 'windup', height: 'low' });
    run(game, 200);
    game.tryDodge('jump');
    expect(waitFor(game, 'recover')).toEqual(['dodged']);
    waitFor(game, 'windup');
    expect(game.phase).toEqual({ kind: 'windup', height: 'high' });
  });

  it('가만히 있거나 반대로 피하면 맞고, 같은 공격이 처음부터 다시 온다', () => {
    const game = new FightGame(RULES);
    waitFor(game, 'windup');
    run(game, 200);
    game.tryDodge('jump');
    expect(waitFor(game, 'hurt')).toEqual(['hurt']);
    expect(game.hearts).toBe(FIGHT.hearts - 1);
    expect(game.isFlawless).toBe(false);
    waitFor(game, 'windup');
    expect(game.phase).toEqual({ kind: 'windup', height: 'high' });
  });

  it('잘못 피했어도 맞기 전에 바꿔 누르면 산다', () => {
    const game = new FightGame(RULES);
    waitFor(game, 'windup');
    game.tryDodge('jump');
    run(game, 200);
    expect(game.tryDodge('duck')).toBe(true);
    expect(waitFor(game, 'opening')).toEqual(['dodged']);
  });

  it('숙이기만 계속 눌러서는 이길 수 없다', () => {
    const game = new FightGame(RULES);
    for (let ms = 0; ms < 10_000; ms += TICK_MS) {
      game.tryDodge('duck');
      game.tryFlick();
      game.update(TICK_MS);
    }
    expect(game.hitCount).toBe(1);
    expect(game.isFlawless).toBe(false);
  });

  it('빈틈이 아닐 때는 딱밤이 안 들어가고, 빈틈을 놓치면 다시 덤빈다', () => {
    const game = new FightGame(RULES);
    expect(game.tryFlick()).toBe(false);
    waitFor(game, 'windup');
    run(game, 200);
    game.tryDodge('duck');
    waitFor(game, 'opening');
    waitFor(game, 'windup');
    expect(game.hitCount).toBe(0);
  });

  it('덤비기도 전에 미리 피하면 일어나는 사이에 맞는다', () => {
    const game = new FightGame(RULES);
    run(game, FIGHT.readyMs - 100);
    game.tryDodge('duck');
    expect(waitFor(game, 'hurt')).toEqual(['hurt']);
  });

  it.each([0, 100, 250, 400])(
    '덤비기 직전에 미리 피했어도, 덤비는 것을 보고 %ims 뒤에 다시 누르면 안 맞는다',
    (reactionMs) => {
      const game = new FightGame(RULES);
      run(game, FIGHT.readyMs - 100);
      game.tryDodge('duck');
      waitFor(game, 'windup');
      run(game, reactionMs);
      expect(game.tryDodge('duck')).toBe(true);
      expect(waitFor(game, 'opening')).toEqual(['dodged']);
    },
  );

  it('같은 공격이 연달아 올 때 앞의 것을 아슬아슬하게 피했어도 다음 것까지 피할 수 있다', () => {
    const game = new FightGame({ ...RULES, rounds: [['high', 'high']] });
    waitFor(game, 'strike');
    game.tryDodge('duck');
    expect(waitFor(game, 'windup')).toEqual(['dodged']);
    expect(game.dodge).toBe('duck');
    expect(game.tryDodge('duck')).toBe(true);
    expect(waitFor(game, 'opening')).toEqual(['dodged']);
  });

  it('이미 이번 공격을 피할 수 있으면 다시 눌러도 달라지지 않는다', () => {
    const game = new FightGame(RULES);
    waitFor(game, 'windup');
    expect(game.tryDodge('duck')).toBe(true);
    run(game, 200);
    expect(game.tryDodge('duck')).toBe(false);
  });

  it('뛰면 떠올랐다가 내려온다', () => {
    const game = new FightGame(RULES);
    waitFor(game, 'windup');
    const lengthMs = RULES.windupMs + FIGHT.strikeMs + FIGHT.graceMs;
    game.tryDodge('jump');
    run(game, lengthMs / 2);
    expect(game.height).toBeCloseTo(FIGHT.jumpHeight, 0);
    run(game, lengthMs / 2);
    expect(game.height).toBe(0);
    expect(game.dodge).toBeNull();
  });

  it('다 맞으면 주저앉았다가 하트를 채워 일어나고, 상대는 느려진다', () => {
    const game = new FightGame(RULES);
    waitFor(game, 'windup');
    const windupMs = () => {
      let ms = 0;
      for (; game.phase.kind === 'windup'; ms += TICK_MS) game.update(TICK_MS);
      return ms;
    };
    const firstMs = windupMs();
    expect(waitFor(game, 'down')).toEqual(['hurt', 'hurt', 'downed']);
    waitFor(game, 'windup');
    expect(game.hearts).toBe(FIGHT.hearts);
    expect(windupMs()).toBeGreaterThan(firstMs * 1.2);
  });

  it.each(GANG_IDS)(
    '%s: 아무것도 안 눌러도 보리가 만들어 준 빈틈에 딱밤을 놓아 45초 안에 끝난다',
    (foe) => {
      const game = new FightGame(FIGHTS[foe]);
      const events: FightEvent[] = [];
      let elapsedMs = 0;
      for (; !game.isDone && elapsedMs < 120_000; elapsedMs += TICK_MS) {
        events.push(...game.update(TICK_MS));
      }
      expect(events.slice(-2)).toEqual(['rescued', 'flicked']);
      expect(game.isRescued).toBe(true);
      expect(elapsedMs).toBeLessThan(45_000);
      expect(game.update(TICK_MS)).toEqual([]);
    },
  );

  it.each(GANG_IDS)('%s: 보고 나서 누르면 한 대도 안 맞고 20초 안에 이긴다', (foe) => {
    for (const reactionMs of [50, 200, 350, 500]) {
      const game = new FightGame(FIGHTS[foe]);
      const elapsedMs = fightWell(game, reactionMs);
      expect(game.isFlawless, `${reactionMs}ms 만에 누름`).toBe(true);
      expect(game.hitCount).toBe(game.goalCount);
      expect(elapsedMs).toBeLessThan(20_000);
    }
  });

  it('한 프레임이 길어도 단계를 건너뛰지 않는다', () => {
    const game = new FightGame(RULES);
    const events = game.update(FIGHT.readyMs + RULES.windupMs + FIGHT.strikeMs + 1);
    expect(events).toEqual(['hurt']);
    expect(game.phase.kind).toBe('hurt');
  });
});
