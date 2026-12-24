import { describe, expect, it } from 'vitest';
import { LONELY } from '../../src/data/music/lonely';
import { LEMON_CAKE } from '../../src/data/music/lemonCake';
import { REUNION } from '../../src/data/music/reunion';
import { BACKDROP_OUTFITS, STORIES, STORY_IDS, type Actor } from '../../src/data/story';

const CUTS = STORY_IDS.flatMap((id) => STORIES[id].cuts.map((cut) => ({ id, ...cut })));

/** 서 있는 그림이 입은 옷 */
function outfitOf(actor: Extract<Actor, { person: 'mingu' | 'daon' }>): string {
  if (actor.person === 'daon') return actor.pose;
  if (actor.pose === 'lying') return 'patient';
  return actor.pose === 'fighter' || actor.pose === 'patient' ? actor.pose : 'apron';
}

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

  it('말하는 사람은 그 장면에 나와 있다', () => {
    const absent = CUTS.flatMap(({ id, actors, lines }) =>
      lines
        .filter(({ speaker }) => speaker && speaker !== 'stranger')
        .filter(({ speaker }) => !actors.some(({ person }) => person === speaker))
        .map(({ text }) => `${id}: ${text}`),
    );
    expect(absent).toEqual([]);
  });

  it('정체를 숨긴 사람이 말할 때는 화면에도 아직 나오지 않는다', () => {
    const hidden = CUTS.filter(({ lines }) => lines.some(({ speaker }) => speaker === 'stranger'));
    expect(hidden.length).toBeGreaterThan(0);
    expect(hidden.flatMap(({ actors }) => actors.map(({ person }) => person))).toEqual(['mingu']);
  });

  it('한 장면에 같은 사람이 둘이거나 한 자리에 두 사람이 겹치지 않는다', () => {
    for (const { actors } of CUTS) {
      expect(new Set(actors.map(({ person }) => person)).size).toBe(actors.length);
      expect(new Set(actors.map(({ spot }) => spot)).size).toBe(actors.length);
    }
  });

  it('서 있는 그림과 말하는 사람의 큰 그림의 옷이 같다', () => {
    for (const { backdrop, actors } of CUTS) {
      for (const actor of actors) {
        if (actor.person !== 'mingu' && actor.person !== 'daon') continue;
        expect(outfitOf(actor)).toBe(BACKDROP_OUTFITS[backdrop][actor.person]);
      }
    }
  });

  it('인트로는 병실에서 쓸쓸하다가 케이크를 먹는 순간 밝아진다', () => {
    const { cuts } = STORIES.intro;
    const bite = cuts.findIndex(({ lines }) => lines[0]?.text === '새콤하고, 달고, 폭신했다.');
    expect(cuts[bite - 1]?.music).toBe(LONELY);
    expect(cuts.slice(bite).every(({ music }) => music === LEMON_CAKE)).toBe(true);
  });

  it('엔딩은 문 종소리에 음악이 끊겼다가 다온이 보이는 순간 테마곡이 돌아온다', () => {
    const { cuts } = STORIES.ending;
    const bell = cuts.findIndex(({ lines }) => lines[0]?.text === '딸랑.');
    expect(cuts.slice(0, bell).every(({ music }) => music === LONELY)).toBe(true);
    expect(cuts[bell]?.music).toBeNull();
    expect(cuts[bell]?.lines[0]?.sound).toBe('doorbell');
    expect(cuts.slice(bell + 1).every(({ music }) => music === REUNION)).toBe(true);
  });

  it('엔딩은 색이 서서히 빠져 종소리에는 회색이고, 다온이 보이는 순간 제 색으로 돌아온다', () => {
    const { cuts } = STORIES.ending;
    const daon = cuts.findIndex(({ actors }) => actors.some(({ person }) => person === 'daon'));
    expect(cuts.slice(0, daon).map(({ drain }) => drain)).toEqual(['slow', 'instant']);
    expect(cuts.slice(daon).every(({ drain }) => drain === undefined)).toBe(true);
  });

  it('화면 색을 빼는 건 엔딩뿐이다', () => {
    const drained = CUTS.filter(({ drain }) => drain !== undefined);
    expect(new Set(drained.map(({ id }) => id))).toEqual(new Set(['ending']));
  });
});
