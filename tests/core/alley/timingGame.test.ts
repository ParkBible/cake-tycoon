import { describe, expect, it } from 'vitest';
import { TimingGame } from '../../../src/core/alley/timingGame';
import { GAME_LIMIT_MS, TIMING_GAMES } from '../../../src/data/alley/games';

describe('때맞춰 누르기', () => {
  const rules = {
    sweepMs: 1000,
    targets: [
      { center: 0.5, width: 0.2 },
      { center: 0.9, width: 0.1 },
    ],
  };

  it('바늘은 양 끝을 오간다', () => {
    const game = new TimingGame(rules);
    game.update(750);
    expect(game.needle).toBeCloseTo(0.75);
    game.update(500);
    expect(game.needle).toBeCloseTo(0.75);
    game.update(750);
    expect(game.needle).toBeCloseTo(0);
  });

  it('칸 안에서 누르면 다음 칸으로 넘어가고, 다 맞히면 끝난다', () => {
    const game = new TimingGame(rules);
    game.update(410);
    expect(game.press()).toBe(true);
    expect(game.target).toEqual(rules.targets[1]);
    game.update(490);
    expect(game.press()).toBe(true);
    expect(game.isDone).toBe(true);
    expect(game.press()).toBe(false);
  });

  it('빗나가면 그대로 다시 할 수 있다', () => {
    const game = new TimingGame(rules);
    game.update(100);
    expect(game.press()).toBe(false);
    expect(game.hitCount).toBe(0);
  });

  it.each(Object.entries(TIMING_GAMES))('%s: 칸이 바늘이 오가는 길 안에 있다', (_name, game) => {
    for (const { center, width } of game.targets) {
      expect(center - width / 2).toBeGreaterThan(0);
      expect(center + width / 2).toBeLessThan(1);
    }
  });

  it('한 번도 못 맞혀도 끝나기는 한다', () => {
    const game = new TimingGame(rules);
    game.update(GAME_LIMIT_MS - 1);
    expect(game.isDone).toBe(false);
    game.update(1);
    expect(game.isDone).toBe(true);
    expect(game.hitCount).toBe(game.goalCount);
  });
});
