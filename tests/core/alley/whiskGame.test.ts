import { describe, expect, it } from 'vitest';
import { WhiskGame, type WhiskEvent } from '../../../src/core/alley/whiskGame';
import { PREP_LIMIT_MS, WHISK } from '../../../src/data/alley/prep';

const STEP_MS = 1000 / 60;

const start = (): WhiskGame => new WhiskGame(WHISK, PREP_LIMIT_MS);

/** 1초에 turnsPerSec바퀴씩 ms 동안 젓는다. 그동안 일어난 일을 돌려준다 */
function stirFor(game: WhiskGame, turnsPerSec: number, ms: number): WhiskEvent[] {
  const events: WhiskEvent[] = [];
  for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) {
    game.stir((turnsPerSec * STEP_MS) / 1000);
    events.push(...game.update(STEP_MS));
  }
  return events;
}

/** 지금 단계의 알맞은 빠르기 한가운데로 저어서 다음 단계까지 간다 */
function finishStage(game: WhiskGame): void {
  const { thickness, pace } = game;
  if (!pace) return;
  for (let frame = 0; game.thickness === thickness && frame < 60 * 10; frame++) {
    game.stir((((pace.min + pace.max) / 2) * STEP_MS) / 1000);
    game.update(STEP_MS);
  }
}

describe('크림 젓기', () => {
  it('단계마다 알맞은 빠르기로 저으면 별 세 개를 받고, 스무 번 셀 동안에 끝난다', () => {
    const game = start();
    for (let stage = 0; stage < WHISK.paces.length; stage++) finishStage(game);
    expect(game.isDone).toBe(true);
    expect(game.stars).toBe(3);
    expect(game.cleanStages).toEqual([true, true, true]);
  });

  it('어느 쪽으로 돌려도 똑같이 저어진다', () => {
    const [clockwise, counter] = [start(), start()];
    clockwise.stir(0.1);
    counter.stir(-0.1);
    clockwise.update(STEP_MS);
    counter.update(STEP_MS);
    expect(counter.turnsPerSec).toBe(clockwise.turnsPerSec);
    expect(clockwise.turnsPerSec).toBeGreaterThan(0);
  });

  it('이쪽저쪽으로 오락가락하면 저어지지 않는다', () => {
    const game = start();
    const [pace] = WHISK.paces;
    for (let flick = 0; flick < 20; flick++) {
      stirFor(game, (flick % 2 ? -1 : 1) * (pace?.max ?? 0), 100);
    }
    expect(game.progress).toBe(0);
  });

  it('너무 빨리 저으면 튀어서 그 단계의 별을 잃고, 닦는 동안에는 저어도 소용없다', () => {
    const game = start();
    expect(stirFor(game, 6, 1000)).toContain('spattered');
    expect(game.isWiping).toBe(true);
    expect(game.turnsPerSec).toBe(0);
    stirFor(game, 0, WHISK.wipeMs);
    expect(game.isWiping).toBe(false);
    for (let stage = 0; stage < WHISK.paces.length; stage++) finishStage(game);
    expect(game.cleanStages).toEqual([false, true, true]);
    expect(game.stars).toBe(2);
  });

  it('잠깐 빨라진 것으로는 튀지 않는다', () => {
    const game = start();
    stirFor(game, 1, 1000);
    const events = [...stirFor(game, 3, 60), ...stirFor(game, 0.9, 1000)];
    expect(events).not.toContain('spattered');
  });

  it('너무 천천히 저으면 되직해지지 않는다', () => {
    const game = start();
    stirFor(game, 0.3, 5000);
    expect(game.progress).toBe(0);
    expect(game.thickness).toBe(0);
  });

  it('되직해질수록 더 빠르게 저어야 하고 덜 튄다', () => {
    const mins = WHISK.paces.map(({ min }) => min);
    const maxes = WHISK.paces.map(({ max }) => max);
    expect(mins).toEqual([...mins].sort((a, b) => a - b));
    expect(maxes).toEqual([...maxes].sort((a, b) => a - b));
  });

  it('한 바퀴 돌 때마다 알려 준다', () => {
    const events = stirFor(start(), 1, 3000);
    expect(events.filter((event) => event === 'whisked')).toHaveLength(2);
  });

  it('손을 놓고 있어도 정해진 시간이 지나면 끝나고, 별은 없다', () => {
    const game = start();
    stirFor(game, 0, PREP_LIMIT_MS + 100);
    expect(game.isDone).toBe(true);
    expect(game.stars).toBe(0);
  });
});
