import { describe, expect, it } from 'vitest';
import { EVENINGS } from '../../../src/data/alley/evenings';

describe('저녁 이야기', () => {
  it('말하는 사람은 그 장면에 나와 있다', () => {
    const absent = EVENINGS.flat().flatMap(({ actors, lines }) =>
      lines.filter(({ speaker }) => speaker && !actors.some(({ person }) => person === speaker)),
    );
    expect(absent).toEqual([]);
  });
});
