import { describe, expect, it } from 'vitest';
import { STORIES, STORY_IDS } from '../../src/data/story';

const CUTS = STORY_IDS.flatMap((id) => STORIES[id].cuts.map((cut) => ({ id, ...cut })));

describe('이야기 대본', () => {
  it('모든 이야기에 장면이 있고 모든 장면에 대사가 있다', () => {
    expect(STORY_IDS.every((id) => STORIES[id].cuts.length > 0)).toBe(true);
    expect(CUTS.every((cut) => cut.lines.length > 0)).toBe(true);
    expect(CUTS.flatMap((cut) => cut.lines).every((line) => line.text.trim() !== '')).toBe(true);
  });

  it('이름 자리는 {shop}만 쓰고, 받침에 따라 달라지는 말을 바로 뒤에 붙이지 않는다', () => {
    const texts = CUTS.flatMap((cut) => cut.lines.map((line) => line.text));
    const placeholders = texts.flatMap((text) => text.match(/\{.*?\}/g) ?? []);
    expect(new Set(placeholders)).toEqual(new Set(['{shop}']));
    expect(texts.filter((text) => /\{shop\}(은|는|이|가|을|를|과|와|으로|로)/.test(text))).toEqual(
      [],
    );
  });

  it('말하는 사람은 그 장면에 서 있다', () => {
    const absent = CUTS.flatMap(({ id, cast, lines }) =>
      lines
        .filter(({ speaker }) => speaker && speaker !== 'stranger' && !cast.includes(speaker))
        .map(({ text }) => `${id}: ${text}`),
    );
    expect(absent).toEqual([]);
  });
});
