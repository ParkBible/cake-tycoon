import { describe, expect, it } from 'vitest';
import { SliceGame, type SliceEvent } from '../../../src/core/alley/sliceGame';
import { SLICE, type Direction } from '../../../src/data/alley/prep';

const STEP_MS = 1000 / 60;
const OPPOSITE: Readonly<Record<Direction, Direction>> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

function wait(game: SliceGame, ms: number): SliceEvent[] {
  const events: SliceEvent[] = [];
  for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) events.push(...game.update(STEP_MS));
  return events;
}

/** 지금 딸기를 썰고 다음 딸기가 올 때까지 기다린다 */
function cutOne(game: SliceGame, isPretty: boolean): void {
  const tip = game.berry?.tip;
  if (tip) game.slice(isPretty ? tip : OPPOSITE[tip]);
  wait(game, SLICE.revealMs + STEP_MS);
}

describe('딸기 썰기', () => {
  it('모두 꼭지에서 뾰족한 끝 쪽으로 그으면 별 세 개를 받는다', () => {
    const game = new SliceGame(SLICE);
    SLICE.berries.forEach(() => cutOne(game, true));
    expect(game.isDone).toBe(true);
    expect(game.stars).toBe(3);
    expect(game.starCount).toBe(3);
  });

  it('엉뚱한 쪽으로 그으면 삐뚤게 썰리고, 예쁜 딸기 두 개마다 별이 하나다', () => {
    const game = new SliceGame(SLICE);
    const stars = SLICE.berries.map((_, index) => {
      cutOne(game, index > 0);
      return game.stars;
    });
    expect(stars).toEqual([0, 0, 1, 1, 2, 2]);
  });

  it('썬 딸기를 잠깐 보여 주는 동안에는 또 썰리지 않는다', () => {
    const game = new SliceGame(SLICE);
    const [first, second] = SLICE.berries;
    if (!first || !second) throw new Error('딸기가 모자라다');
    game.slice(first.tip);
    game.slice(second.tip);
    expect(wait(game, STEP_MS)).toEqual(['sliced']);
    expect(game.lastCut).toBe('sliced');
    expect(game.berry).toBe(first);
    wait(game, SLICE.revealMs);
    expect(game.lastCut).toBeNull();
    expect(game.berry).toBe(second);
  });

  it('너무 오래 망설이면 삐뚤게 썰리고 다음 딸기로 넘어간다', () => {
    const game = new SliceGame(SLICE);
    const waitMs = SLICE.berries[0]?.waitMs ?? 0;
    expect(wait(game, waitMs - 100)).toEqual([]);
    expect(game.patience).toBeLessThan(0.1);
    expect(wait(game, 200)).toEqual(['crooked']);
    expect(game.cutCount).toBe(1);
  });

  it('갈수록 빨리 그어야 한다', () => {
    const waits = SLICE.berries.map(({ waitMs }) => waitMs);
    expect(waits).toEqual([...waits].sort((a, b) => b - a));
  });

  it('손을 놓고 있어도 20초 안에 끝나고, 별은 없다', () => {
    const game = new SliceGame(SLICE);
    wait(game, 20_000);
    expect(game.isDone).toBe(true);
    expect(game.stars).toBe(0);
  });
});
