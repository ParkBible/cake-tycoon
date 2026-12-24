import { describe, expect, it } from 'vitest';
import { PushGame } from '../../../src/core/alley/pushGame';
import { GAME_LIMIT_MS, PUSH_GAMES, type PushRules } from '../../../src/data/alley/games';

describe('힘껏 밀기', () => {
  it('누를 때마다 차고 쉬면 준다', () => {
    const game = new PushGame({ perPush: 0.4, drainPerSec: 0.1 });
    game.push();
    game.update(1000);
    expect(game.progress).toBeCloseTo(0.3);
    game.update(10_000);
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

  it('아무리 못 눌러도 끝나기는 한다', () => {
    const game = new PushGame(PUSH_GAMES.truck);
    game.update(GAME_LIMIT_MS - 1);
    expect(game.isDone).toBe(false);
    game.update(1);
    expect(game.isDone).toBe(true);
    expect(game.progress).toBe(1);
  });
});
