import { describe, expect, it } from 'vitest';
import { REUNION } from '../../../src/data/music/reunion';
import { TITLE } from '../../../src/data/music/title';

describe('다시 만난 날 (엔딩)', () => {
  it('타이틀과 같은 멜로디를 훨씬 느리게, 드럼 없이 부른다', () => {
    expect(REUNION.channels.melody?.bars).toEqual(TITLE.channels.melody?.bars);
    expect(REUNION.bpm).toBeLessThan(TITLE.bpm * 0.7);
    expect(Object.values(REUNION.channels).some(({ kind }) => kind === 'drum')).toBe(false);
  });
});
