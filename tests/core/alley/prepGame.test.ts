import { describe, expect, it } from 'vitest';
import { startPrep } from '../../../src/core/alley/prepGame';
import { PREP_IDS, PREP_LIMIT_MS } from '../../../src/data/alley/prep';

describe('재료 손질 놀이', () => {
  it.each(PREP_IDS)('%s: 손을 놓고 있어도 20초 안에 별 없이 끝난다', (id) => {
    const run = startPrep(id);
    expect(run.id).toBe(id);
    expect(run.game.isDone).toBe(false);
    for (let elapsed = 0; elapsed <= PREP_LIMIT_MS; elapsed += 20) run.game.update(20);
    expect(run.game.isDone).toBe(true);
    expect(run.game.stars).toBe(0);
  });
});
