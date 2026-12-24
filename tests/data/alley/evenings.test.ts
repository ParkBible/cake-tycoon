import { describe, expect, it } from 'vitest';
import { EVENINGS } from '../../../src/data/alley/evenings';

describe('저녁 이야기', () => {
  it('말하는 사람은 그 장면에 나와 있다', () => {
    const absent = EVENINGS.flat().flatMap(({ actors, lines }) =>
      lines.filter(({ speaker }) => speaker && !actors.some(({ person }) => person === speaker)),
    );
    expect(absent).toEqual([]);
  });

  it('한 장면에 같은 사람이 둘이거나 한 자리에 두 사람이 겹치지 않는다', () => {
    for (const { actors } of EVENINGS.flat()) {
      expect(new Set(actors.map(({ person }) => person)).size).toBe(actors.length);
      expect(new Set(actors.map(({ spot }) => spot)).size).toBe(actors.length);
    }
  });
});
