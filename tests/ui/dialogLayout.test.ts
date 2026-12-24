import { describe, expect, it } from 'vitest';
import { SCREEN_SHAPES } from '../../src/config';
import { clipShopName, fillShopName } from '../../src/core/shopName';
import { ERRANDS, ERRAND_IDS } from '../../src/data/alley/errands';
import { EVENINGS, TOMORROW_LINES } from '../../src/data/alley/evenings';
import { MAIN_STORIES } from '../../src/data/alley/mainStories';
import type { AlleyStep } from '../../src/data/alley/script';
import { RESIDENT_IDS, SMALL_TALK } from '../../src/data/alley/smallTalk';
import { BRIEFINGS } from '../../src/data/guide';
import { NAMING_LINES } from '../../src/data/shopName';
import { STORIES, STORY_IDS } from '../../src/data/story';
import { dialogLineWidth } from '../../src/ui/dialogLayout';
import { countLines, textWidth } from '../support/pixelFont';

const MAX_LINES = 2;
/** 간판에 들어가는 이름 가운데 글자 폭이 가장 넓은 것 */
const WIDEST_SHOP_NAME = clipShopName('W'.repeat(100));

const alleyTexts = (steps: readonly AlleyStep[]): string[] =>
  steps.flatMap((step) => (step.kind === 'talk' ? step.lines.map(({ text }) => text) : []));

const ALLEY_LINES = [
  ...MAIN_STORIES.flatMap(({ steps }) => alleyTexts(steps)),
  ...ERRAND_IDS.flatMap((id) => {
    const { opening, outcomes, lockedText } = ERRANDS[id];
    const steps = [...opening, ...outcomes.flatMap((outcome) => outcome.steps)];
    return [...alleyTexts(steps), ...(lockedText === null ? [] : [lockedText])];
  }),
  ...RESIDENT_IDS.flatMap((id) => SMALL_TALK[id].flat().map(({ text }) => text)),
  ...EVENINGS.flatMap((cuts) => cuts.flatMap(({ lines }) => lines.map(({ text }) => text))),
  ...TOMORROW_LINES,
];

const LINES = [
  ...ALLEY_LINES,
  ...STORY_IDS.flatMap((id) =>
    STORIES[id].cuts.flatMap((cut) => cut.lines.map(({ text }) => text)),
  ),
  ...Object.values(BRIEFINGS).flatMap((lines) => lines ?? []),
  ...Object.values(NAMING_LINES),
];

describe('대화창', () => {
  it.each(SCREEN_SHAPES)('%s 화면에서 어떤 대사도 두 줄을 넘지 않는다', (shape) => {
    const width = dialogLineWidth(shape);
    const filled = LINES.map((line) => fillShopName(line, WIDEST_SHOP_NAME));
    expect(filled.filter((line) => countLines(line, width) > MAX_LINES)).toEqual([]);
  });

  it('글꼴에서 읽은 글자 폭으로 줄을 센다', () => {
    expect(textWidth('가 A')).toBe(12 + 5 + 8);
    expect(countLines('가나 다라', textWidth('가나 '))).toBe(2);
    expect(countLines('가나 다라\n마', textWidth('가나 다라'))).toBe(2);
  });
});
