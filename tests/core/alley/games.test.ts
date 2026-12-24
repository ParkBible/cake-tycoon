import { describe, expect, it } from 'vitest';
import { PushGame } from '../../../src/core/alley/pushGame';
import { RunGame } from '../../../src/core/alley/runGame';
import { TimingGame } from '../../../src/core/alley/timingGame';
import {
  PUSH_GAMES,
  RUN_GAME,
  TIMING_GAMES,
  type PushRules,
  type RunRules,
} from '../../../src/data/alley/games';

const TICK_MS = 20;

describe('힘껏 밀기', () => {
  it('누를 때마다 차고 쉬면 준다', () => {
    const game = new PushGame({ perPush: 0.4, drainPerSec: 0.1 });
    game.push();
    game.update(1000);
    expect(game.progress).toBeCloseTo(0.3);
    game.update(60_000);
    expect(game.progress).toBe(0);
  });

  it('가득 차면 끝나고 더 줄지 않는다', () => {
    const game = new PushGame({ perPush: 0.6, drainPerSec: 0.1 });
    game.push();
    game.push();
    game.update(5000);
    expect(game.progress).toBe(1);
    expect(game.isDone).toBe(true);
  });

  it.each(Object.entries(PUSH_GAMES))(
    '%s: 1초에 세 번만 눌러도 10초 안에 끝난다',
    (_name, rules: PushRules) => {
      const game = new PushGame(rules);
      let sec = 0;
      for (; !game.isDone && sec < 60; sec += 1 / 3) {
        game.push();
        game.update(1000 / 3);
      }
      expect(sec).toBeLessThan(10);
    },
  );
});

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
});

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
