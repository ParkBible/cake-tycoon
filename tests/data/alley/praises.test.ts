import { describe, expect, it } from 'vitest';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { BORI_PRAISES, PRAISER_IDS, PRAISES, SHOP_OUTCOMES } from '../../../src/data/alley/praises';
import { STREET_BUBBLE } from '../../../src/scenes/alley/layout';
import { countLines } from '../../support/pixelFont';

const MAX_LINES = 2;
/** 어제가 있는 날의 수. 1일차에는 어제 장사가 없다 */
const DAY_COUNT = LAST_ALLEY_DAY - 1;

const talks = [
  ...PRAISER_IDS.flatMap((speaker) =>
    PRAISES[speaker].flatMap((day, index) =>
      SHOP_OUTCOMES.map((outcome) => ({
        name: `${speaker} ${index + 2}일차 ${outcome}`,
        speaker,
        lines: day[outcome],
      })),
    ),
  ),
  ...[...BORI_PRAISES.stranger, BORI_PRAISES.friend].map((lines, index) => ({
    name: `bori ${index}`,
    speaker: 'bori' as const,
    lines,
  })),
];

describe('어제 장사 칭찬', () => {
  it('만들어 둔 날마다 하는 말이 있다', () => {
    for (const id of PRAISER_IDS) expect(PRAISES[id]).toHaveLength(DAY_COUNT);
    expect(BORI_PRAISES.stranger).toHaveLength(DAY_COUNT);
  });

  it.each(talks)('$name: 이웃이 먼저 말하고 민구와 번갈아 주고받는다', ({ speaker, lines }) => {
    expect(lines.length).toBeGreaterThan(1);
    const speakers = lines.map((line) => line.speaker);
    expect(speakers).toEqual(lines.map((_, index) => (index % 2 === 0 ? speaker : 'mingu')));
  });

  it('어떤 말도 말풍선 안에서 두 줄을 넘지 않는다', () => {
    const texts = talks.flatMap(({ lines }) => lines.map(({ text }) => text));
    expect(texts.filter((text) => countLines(text, STREET_BUBBLE.textWidth) > MAX_LINES)).toEqual(
      [],
    );
  });

  it('같은 말을 두 번 쓰지 않는다', () => {
    const openings = talks.map(({ lines }) => lines[0]?.text);
    expect(new Set(openings).size).toBe(openings.length);
  });
});
