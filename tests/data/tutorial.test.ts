import { describe, expect, it } from 'vitest';
import { DAYS } from '../../src/data/days';
import { TUTORIALS } from '../../src/data/tutorial';

describe('TUTORIALS', () => {
  it('토핑이 없고 시트가 타지 않는 날에만 있다', () => {
    for (const { day, menu, burnMs } of DAYS) {
      if (!TUTORIALS[day]) continue;
      expect(menu.steps).toBe(2);
      expect(burnMs).toBeNull();
    }
  });

  it('대사 속 자리는 {sheet}와 {cream}만 쓴다', () => {
    const texts = Object.values(TUTORIALS).flatMap((lines) => Object.values(lines ?? {}));
    const placeholders = texts.flatMap((text) => text.match(/\{.*?\}/g) ?? []);
    expect(new Set(placeholders)).toEqual(new Set(['{sheet}', '{cream}']));
  });
});
