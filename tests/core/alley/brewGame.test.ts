import { describe, expect, it } from 'vitest';
import { BrewGame } from '../../../src/core/alley/brewGame';
import {
  BREW_GAMES,
  BREW_LIMIT_MS,
  BREW_WISHES,
  TEA_SHADE_ENDS,
  VERDICT_MS,
  type BrewRules,
  type BrewWish,
} from '../../../src/data/alley/brewing';

const STEP_MS = 10;
const cup = (wish: BrewWish) => ({ wish, from: 'youth', order: '한 잔이요' }) as const;
const rules = (...wishes: BrewWish[]): BrewRules => ({
  steepMs: 1000,
  cups: wishes.map(cup),
});
const run = (game: BrewGame, ms: number): void => {
  for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) game.update(STEP_MS);
};
/** 찻물이 그 빛깔이 될 때까지 우린다 */
const steepTo = (game: BrewGame, shade: number): void => {
  while (game.shade < shade) game.update(STEP_MS);
};
/** 바라는 빛깔에 맞춰 한 잔을 내고, 다 마실 때까지 기다린다 */
const servePerfectly = (game: BrewGame): void => {
  if (game.cup) steepTo(game, BREW_WISHES[game.cup.wish]);
  expect(game.press()).toBe('perfect');
  run(game, VERDICT_MS);
};

describe('BrewGame', () => {
  it('바라는 빛깔에서 한 번에 건지면 완벽한 잔이고, 다 마시면 다음 잔을 우린다', () => {
    const game = new BrewGame(rules('light', 'strong'));
    steepTo(game, BREW_WISHES.light);
    expect(game.press()).toBe('perfect');
    expect(game.cup?.wish).toBe('light');
    expect(game.isSipping).toBe(true);
    run(game, VERDICT_MS);
    expect(game.cup?.wish).toBe('strong');
    expect(game.level).toBe(0);
    servePerfectly(game);
    expect(game.isDone).toBe(true);
    expect(game.perfectCount).toBe(2);
  });

  it('건져야 하는 동안을 알려 주고, 그동안 건지면 언제나 완벽하다', () => {
    for (const wish of ['light', 'medium', 'strong'] as const) {
      const game = new BrewGame(rules(wish));
      const { from, to } = game.target ?? { from: 1, to: 0 };
      while (game.level < from) game.update(STEP_MS);
      expect(game.shade).toBe(BREW_WISHES[wish]);
      while (game.level + STEP_MS / 1000 < to) game.update(STEP_MS);
      expect(game.press()).toBe('perfect');
      run(game, VERDICT_MS);
      expect(game.target).toBeNull();
    }
  });

  it('너무 일찍 건지면 이어서 더 우리고, 완벽한 잔으로는 치지 않는다', () => {
    const game = new BrewGame(rules('medium'));
    steepTo(game, 1);
    const { level } = game;
    expect(game.press()).toBe('weak');
    expect(game.level).toBe(level);
    steepTo(game, BREW_WISHES.medium);
    expect(game.press()).toBe('fine');
    run(game, VERDICT_MS);
    expect(game.isDone).toBe(true);
    expect(game.perfectCount).toBe(0);
  });

  it('너무 진해지면 써서 새로 우린다', () => {
    const game = new BrewGame(rules('light'));
    steepTo(game, BREW_WISHES.light + 1);
    expect(game.press()).toBe('bitter');
    expect(game.level).toBe(0);
    steepTo(game, BREW_WISHES.light);
    expect(game.press()).toBe('fine');
  });

  it('안 누르고 두면 끝까지 우러나서 저절로 새로 우린다', () => {
    const game = new BrewGame(rules('strong'));
    const events = [];
    while (game.verdict !== 'bitter') events.push(...game.update(STEP_MS));
    expect(events).toEqual([...TEA_SHADE_ENDS.slice(1).map(() => 'deeper'), 'bitter']);
    expect(game.level).toBe(0);
  });

  it('손님이 마시는 동안에는 눌러도 아무 일이 없다', () => {
    const game = new BrewGame(rules('light', 'light'));
    steepTo(game, BREW_WISHES.light);
    game.press();
    expect(game.press()).toBeNull();
    expect(game.servedCups).toEqual(['perfect']);
  });

  it('한 번 못 맞춘 것은 그 잔에만 남는다', () => {
    const game = new BrewGame(rules('light', 'medium'));
    game.press();
    steepTo(game, BREW_WISHES.light);
    game.press();
    run(game, VERDICT_MS);
    servePerfectly(game);
    expect(game.servedCups).toEqual(['fine', 'perfect']);
  });

  it('끝까지 못 맞춰도 정해 둔 시간이 지나면 다 낸 것으로 치고 끝난다', () => {
    const game = new BrewGame(rules('light', 'medium', 'strong'));
    run(game, BREW_LIMIT_MS);
    expect(game.isDone).toBe(true);
    expect(game.servedCups).toEqual(['fine', 'fine', 'fine']);
    expect(game.update(STEP_MS)).toEqual([]);
    expect(game.press()).toBeNull();
  });

  it.each(BREW_GAMES)(
    '$steepMs ms짜리: 빛깔을 보고 눌러도 늦지 않고, 제한 시간이 넉넉하다',
    (game) => {
      const REACTION_MS = 600;
      for (const { wish } of game.cups) {
        const shade = BREW_WISHES[wish];
        const start = TEA_SHADE_ENDS[shade - 1] ?? 0;
        const end = TEA_SHADE_ENDS[shade] ?? 0;
        expect((end - start) * game.steepMs).toBeGreaterThan(REACTION_MS);
      }
      // 잔마다 끝까지 우러나는 것을 한 번씩은 볼 수 있다
      expect(BREW_LIMIT_MS).toBeGreaterThan(game.cups.length * (game.steepMs + VERDICT_MS));
    },
  );
});
