import { describe, expect, it } from 'vitest';
import { ZestGame, type ZestEvent } from '../../../src/core/alley/zestGame';
import { PREP_LIMIT_MS, ZEST } from '../../../src/data/alley/prep';

const STEP_MS = 1000 / 60;

const start = (): ZestGame => new ZestGame(ZEST, PREP_LIMIT_MS);

/** 멈출 때까지 쉬지 않고 문지른다. 그동안 일어난 일을 돌려준다 */
function rubUntil(game: ZestGame, isEnough: () => boolean): ZestEvent[] {
  const events: ZestEvent[] = [];
  for (let frame = 0; !isEnough() && frame < 60 * 30; frame++) {
    game.rub(1);
    events.push(...game.update(STEP_MS));
  }
  return events;
}

function wait(game: ZestGame, ms: number): ZestEvent[] {
  const events: ZestEvent[] = [];
  for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) events.push(...game.update(STEP_MS));
  return events;
}

/** 빛깔이 옅어지자마자 돌린다 */
function peelFace(game: ZestGame): void {
  rubUntil(game, () => game.shade === 2);
  game.turn();
  wait(game, ZEST.turnMs + STEP_MS);
}

describe('레몬 껍질 갈기', () => {
  it('빛깔이 옅어졌을 때 돌리면 면마다 별을 하나씩 받는다', () => {
    const game = start();
    for (let face = 0; face < ZEST.faces.length; face++) peelFace(game);
    expect(game.isDone).toBe(true);
    expect(game.stars).toBe(3);
  });

  it('문지를수록 빛깔이 한 단계씩 옅어진다', () => {
    const game = start();
    const shades = [game.shade];
    rubUntil(game, () => {
      if (game.shade !== shades.at(-1)) shades.push(game.shade);
      return game.isTurning;
    });
    expect(shades).toEqual([0, 1, 2, 3]);
  });

  it('하얀 속까지 갈면 그 면은 별이 없고 저절로 다음 면으로 돌아간다', () => {
    const game = start();
    expect(rubUntil(game, () => game.isTurning).at(-1)).toBe('pithy');
    expect(game.cleanFaces).toEqual([false]);
    wait(game, ZEST.turnMs + STEP_MS);
    expect(game.shade).toBe(0);
  });

  it('덜 간 채로 돌리려고 하면 안 돌아가고 그 면의 별을 잃는다', () => {
    const game = start();
    game.turn();
    expect(wait(game, STEP_MS)).toEqual(['unripe']);
    expect(game.isTurning).toBe(false);
    peelFace(game);
    expect(game.cleanFaces).toEqual([false]);
    peelFace(game);
    expect(game.cleanFaces).toEqual([false, true]);
  });

  it('돌아가는 동안에는 문질러도 갈리지 않고 또 돌릴 수도 없다', () => {
    const game = start();
    rubUntil(game, () => game.shade === 2);
    game.turn();
    game.turn();
    game.rub(1);
    expect(wait(game, STEP_MS)).toEqual(['peeled']);
    expect(game.shade).toBe(2);
    expect(game.cleanFaces).toEqual([true]);
  });

  it('확 문지르고 손을 놓아도 문지른 만큼은 마저 갈린다', () => {
    const game = start();
    game.rub(1);
    expect(wait(game, 1000 / ZEST.maxStrokesPerSec + STEP_MS)).toEqual(['grated']);
  });

  it('한꺼번에 몰아서 문질러도 다 쌓이지는 않는다', () => {
    const game = start();
    for (let i = 0; i < 20; i++) game.rub(1);
    expect(wait(game, 3000)).toEqual(['grated']);
  });

  it('아무리 빨리 문질러도 돌릴 틈이 0.5초는 있다', () => {
    for (const { ready, pith } of ZEST.faces) {
      expect((pith - ready) / ZEST.maxStrokesPerSec).toBeGreaterThan(0.5);
    }
  });

  it('손을 놓고 있어도 정해진 시간이 지나면 끝나고, 별은 없다', () => {
    const game = start();
    wait(game, PREP_LIMIT_MS + 100);
    expect(game.isDone).toBe(true);
    expect(game.stars).toBe(0);
  });
});
