import { describe, expect, it } from 'vitest';
import { SCREEN_SHAPES } from '../../src/config';
import { eventFor } from '../../src/core/alley/happenings';
import { NEW_JOURNEY, finishMainStory } from '../../src/core/alley/journey';
import { hearFavor } from '../../src/core/alley/neighbors';
import { clipShopName, fillShopName } from '../../src/core/shopName';
import { ERRANDS, ERRAND_IDS, POT_WHILE_WATCHED } from '../../src/data/alley/errands';
import { EVENINGS, TOMORROW_LINES } from '../../src/data/alley/evenings';
import { FAVOR_ENDINGS } from '../../src/data/alley/favorEndings';
import { CALLERS, FAVORS, FAVOR_IDS, ONE_FAVOR_NOTE } from '../../src/data/alley/favors';
import { HEART_TALKS } from '../../src/data/alley/heartTalks';
import { KITCHEN_TALK, PREP_STORIES } from '../../src/data/alley/kitchen';
import { MAIN_STORIES } from '../../src/data/alley/mainStories';
import { BORI_PRAISES, PRAISES } from '../../src/data/alley/praises';
import { SEAT_STORIES } from '../../src/data/alley/seatStories';
import { RUMORS, RUMOR_IDS } from '../../src/data/alley/rumors';
import { FIRST_TEA_BRIEFING, FRIEND_BRIEFING, SHOP_BRIEFINGS } from '../../src/data/alley/shopTalk';
import { RESIDENT_IDS, SMALL_TALK } from '../../src/data/alley/smallTalk';
import { BREW_STORIES, TEAHOUSE_TALK } from '../../src/data/alley/teahouse';
import { BRIEFINGS } from '../../src/data/guide';
import { NAMING_LINES } from '../../src/data/shopName';
import { STORIES, STORY_IDS } from '../../src/data/story';
import { LAYOUTS } from '../../src/scenes/alley/layout';
import { dialogLineWidth } from '../../src/ui/dialogLayout';
import { choicesIn, linesIn } from '../support/alleyScript';
import { countLines, textWidth } from '../support/pixelFont';

const MAX_LINES = 2;
/** 버튼 테두리와 글자 사이에 남기는 틈 */
const BUTTON_MARGIN = 10;
/** 간판에 들어가는 이름 가운데 글자 폭이 가장 넓은 것 */
const WIDEST_SHOP_NAME = clipShopName('W'.repeat(100));

const ALLEY_STEPS = [
  ...MAIN_STORIES.flatMap(({ steps }) => steps),
  ...Object.values(HEART_TALKS).flatMap(({ steps }) => steps),
  ...[
    ...ERRAND_IDS.map((id) => ERRANDS[id]),
    ...BREW_STORIES,
    POT_WHILE_WATCHED,
    ...Object.values(PREP_STORIES),
  ].flatMap(({ opening, outcomes }) => {
    return [...opening, ...outcomes.flatMap((outcome) => outcome.steps)];
  }),
];
/** 이웃의 부탁을 듣고 답하고, 저녁에 뒷이야기를 듣기까지 */
const FAVOR_LINES = [
  ONE_FAVOR_NOTE.text,
  ...FAVOR_IDS.flatMap((id) => {
    const { request, reminder, thanks, noHurry, cheer, tooLate, briefing } = FAVORS[id];
    const { kept, missed } = FAVOR_ENDINGS[id];
    const talks = [request, reminder, thanks, noHurry, cheer, tooLate, kept.lines, missed.lines];
    return [briefing, ...talks.flat().map(({ text }) => text)];
  }),
  ...CALLERS.flatMap(({ talk }) => talk.map(({ text }) => text)),
];
/** 부탁을 처음 들었을 때와 다시 물을 때 고르는 말 */
const FAVOR_LABELS = FAVOR_IDS.flatMap((id) => {
  const morning = finishMainStory({ ...NEW_JOURNEY, day: FAVORS[id].day });
  return [morning, hearFavor(morning, id)].flatMap((journey) => {
    const outcomes = eventFor({ kind: 'favor', id }, journey)?.outcomes ?? [];
    return outcomes.flatMap(({ label }) => label ?? []);
  });
});
/** 어제 장사 이야기. 걸어가며 말풍선으로 듣거나, 말을 걸어서 대화창으로 듣는다 */
const PRAISE_LINES = [
  ...Object.values(PRAISES).flatMap((days) => days.flatMap((day) => Object.values(day).flat())),
  ...[...BORI_PRAISES.stranger, BORI_PRAISES.friend].flat(),
].map(({ text }) => text);
const ALLEY_LINES = [
  ...PRAISE_LINES,
  ...FAVOR_LINES,
  ...linesIn(ALLEY_STEPS).map(({ text }) => text),
  ...ERRAND_IDS.flatMap((id) => ERRANDS[id].lockedText ?? []),
  ...RESIDENT_IDS.flatMap((id) => SMALL_TALK[id].flat().map(({ text }) => text)),
  ...Object.values(TEAHOUSE_TALK).flatMap((days) => days.flat().map(({ text }) => text)),
  ...KITCHEN_TALK.flat().map(({ text }) => text),
  ...[...EVENINGS.flat(), ...Object.values(SEAT_STORIES)].flatMap(({ lines }) =>
    lines.map(({ text }) => text),
  ),
  ...TOMORROW_LINES,
  ...SHOP_BRIEFINGS.flat(),
  ...FIRST_TEA_BRIEFING,
  FRIEND_BRIEFING.line,
  ...RUMOR_IDS.flatMap((id) => [...RUMORS[id].lines.map(({ text }) => text), RUMORS[id].reply]),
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

  it.each(SCREEN_SHAPES)('%s 화면에서 고르는 말은 버튼 한 줄에 들어간다', (shape) => {
    const outcomes = ERRAND_IDS.flatMap((id) => ERRANDS[id].outcomes);
    const labels = [
      ...choicesIn(ALLEY_STEPS),
      ...outcomes.flatMap(({ label }) => label ?? []),
      ...FAVOR_LABELS,
    ];
    expect(FAVOR_LABELS.length).toBeGreaterThan(FAVOR_IDS.length);
    const roomPx = LAYOUTS[shape].choices.width - 2 * BUTTON_MARGIN;
    expect(labels.filter((label) => textWidth(label) > roomPx)).toEqual([]);
  });

  it('글꼴에서 읽은 글자 폭으로 줄을 센다', () => {
    expect(textWidth('가 A')).toBe(12 + 5 + 8);
    expect(countLines('가나 다라', textWidth('가나 '))).toBe(2);
    expect(countLines('가나 다라\n마', textWidth('가나 다라'))).toBe(2);
  });
});
