import { describe, expect, it } from 'vitest';
import { SCREEN_SIZES, STORY_STAGE_SCALE } from '../../../src/config';
import { EVENINGS } from '../../../src/data/alley/evenings';
import { STORIES, STORY_IDS, type SpeakerId } from '../../../src/data/story';
import { SPOTS } from '../../../src/scenes/story/stageLayout';
import {
  centeredViewLeft,
  cutViewLeft,
  speakerViewLeft,
  type StageCut,
} from '../../../src/scenes/story/stageView';

const WIDE_VIEW = SCREEN_SIZES.wide.width / STORY_STAGE_SCALE;
const TALL_VIEW = SCREEN_SIZES.tall.width / STORY_STAGE_SCALE;
const PERSON_HALF_WIDTH = 24;

const CUTS = [...STORY_IDS.flatMap((id) => STORIES[id].cuts), ...EVENINGS.flat()];

const TWO_BEDS: StageCut = {
  backdrop: 'ward',
  actors: [
    { person: 'mingu', pose: 'lying', spot: 'left-bed' },
    { person: 'daon', pose: 'patient', spot: 'right-bed' },
  ],
  cake: null,
};
const VISIT: StageCut = {
  ...TWO_BEDS,
  actors: [{ person: 'saemi', pose: 'stand', spot: 'bedside' }, ...TWO_BEDS.actors],
};

/** 그 사람이 보이는 범위에 온전히 들어왔는지 */
function isSeen({ actors }: StageCut, person: SpeakerId, viewLeft: number): boolean {
  const actor = actors.find((it) => it.person === person);
  if (!actor) return false;
  const { centerX } = SPOTS[actor.spot];
  return (
    centerX - PERSON_HALF_WIDTH >= viewLeft && centerX + PERSON_HALF_WIDTH <= viewLeft + TALL_VIEW
  );
}

describe('cutViewLeft', () => {
  it('무대에 있는 사람이 다 들어오면 모두 보여 준다', () => {
    const viewLeft = cutViewLeft(TWO_BEDS, TALL_VIEW);
    expect(isSeen(TWO_BEDS, 'mingu', viewLeft)).toBe(true);
    expect(isSeen(TWO_BEDS, 'daon', viewLeft)).toBe(true);
  });

  it('병문안 장면은 해설이 먼저 나와도 막 들어온 새미부터 보인다', () => {
    expect(isSeen(VISIT, 'saemi', cutViewLeft(VISIT, TALL_VIEW))).toBe(true);
  });

  it('케이크까지는 다 안 들어오면 사람만이라도 모두 보여 준다', () => {
    const reunion: StageCut = {
      backdrop: 'warm-night',
      actors: [
        { person: 'daon', pose: 'dress', spot: 'door' },
        { person: 'mingu', pose: 'surprised', spot: 'opposite-seat' },
      ],
      cake: 'slice',
    };
    const viewLeft = cutViewLeft(reunion, TALL_VIEW);
    expect(isSeen(reunion, 'daon', viewLeft)).toBe(true);
    expect(isSeen(reunion, 'mingu', viewLeft)).toBe(true);
  });
});

describe('speakerViewLeft', () => {
  it('말하는 사람이 들어올 만큼만 민다', () => {
    const start = cutViewLeft(VISIT, TALL_VIEW);
    expect(speakerViewLeft(start, VISIT, 'mingu', TALL_VIEW)).toBe(start);
    const toDaon = speakerViewLeft(start, VISIT, 'daon', TALL_VIEW);
    expect(toDaon + TALL_VIEW).toBe(SPOTS['right-bed'].centerX + PERSON_HALF_WIDTH);
  });

  it('해설이거나 무대에 없는 사람이 말하면 보던 곳을 그대로 본다', () => {
    expect(speakerViewLeft(50, VISIT, null, TALL_VIEW)).toBe(50);
    expect(speakerViewLeft(50, VISIT, 'stranger', TALL_VIEW)).toBe(50);
  });
});

describe('모든 이야기', () => {
  it('세로 화면에서 말하는 사람은 늘 온전히 보인다', () => {
    for (const cut of CUTS) {
      let viewLeft = cutViewLeft(cut, TALL_VIEW);
      for (const { speaker, text } of cut.lines) {
        viewLeft = speakerViewLeft(viewLeft, cut, speaker, TALL_VIEW);
        if (speaker === null || speaker === 'stranger') continue;
        expect(isSeen(cut, speaker, viewLeft), text).toBe(true);
      }
    }
  });

  it('가로 화면에는 무대가 다 들어와서 밀지 않는다', () => {
    for (const cut of CUTS) {
      const viewLeft = cutViewLeft(cut, WIDE_VIEW);
      expect(viewLeft).toBe(0);
      for (const { speaker } of cut.lines) {
        expect(speakerViewLeft(viewLeft, cut, speaker, WIDE_VIEW)).toBe(0);
      }
    }
  });
});

describe('centeredViewLeft', () => {
  it('보려는 곳을 가운데에 두되, 무대 밖은 보이지 않게 끝에서 멈춘다', () => {
    expect(centeredViewLeft(WIDE_VIEW / 2, 100)).toBe(WIDE_VIEW / 2 - 50);
    expect(centeredViewLeft(10, 100)).toBe(0);
    expect(centeredViewLeft(WIDE_VIEW - 10, 100)).toBe(WIDE_VIEW - 100);
  });
});
