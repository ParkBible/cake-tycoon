import { describe, expect, it } from 'vitest';
import { RunGame } from '../../../src/core/alley/runGame';
import { RUN_GAME, type RunRules } from '../../../src/data/alley/games';

const TICK_MS = 20;

describe('새벽 달리기', () => {
  const rules: RunRules = {
    fromX: 0,
    toX: 300,
    speedPxPerSec: 100,
    jumpMs: 500,
    jumpHeight: 30,
    puddleWidth: 20,
    splash: { speedScale: 0.5, durationMs: 400 },
    puddlesByDay: [[100], [150]],
  };
  const runUntil = (game: RunGame, x: number) => {
    while (game.x < x) game.update(TICK_MS);
  };

  it('뛰어넘으면 웅덩이를 밟지 않는다', () => {
    const game = new RunGame(rules, 1);
    runUntil(game, 80);
    expect(game.jump()).toBe(true);
    expect(game.jump()).toBe(false);
    runUntil(game, 130);
    expect(game.splashCount).toBe(0);
    expect(game.height).toBe(0);
  });

  it('밟으면 한 번만 첨벙거리고 잠깐 느려졌다가 다시 달린다', () => {
    const game = new RunGame(rules, 1);
    const splashes = [];
    while (!game.isDone) splashes.push(game.update(TICK_MS));
    expect(splashes.filter(Boolean)).toHaveLength(1);
    expect(game.splashCount).toBe(1);
    expect(game.isSlowed).toBe(false);
    expect(game.x).toBe(rules.toX);
  });

  it('날마다 웅덩이 자리가 바뀐다', () => {
    expect(new RunGame(rules, 2).puddles).toEqual([150]);
    expect(new RunGame(rules, 3).puddles).toEqual([100]);
  });

  it.each(RUN_GAME.puddlesByDay.map((_, index) => index + 1))(
    '%i일차: 때맞춰 뛰면 하나도 안 밟고 갈 수 있다',
    (day) => {
      const game = new RunGame(RUN_GAME, day);
      const { speedPxPerSec, jumpMs } = RUN_GAME;
      const jumpLength = (speedPxPerSec * jumpMs) / 1000;
      while (!game.isDone) {
        // 웅덩이가 뛰는 거리 한가운데에 오도록 뛴다
        const isNear = (x: number) => {
          const ahead = (x - game.x) * game.heading;
          return ahead > 0 && ahead <= jumpLength / 2;
        };
        if (game.puddles.some(isNear)) game.jump();
        game.update(TICK_MS);
      }
      expect(game.splashCount).toBe(0);
    },
  );
});
