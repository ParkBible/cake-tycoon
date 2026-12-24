import { describe, expect, it } from 'vitest';
import { SCREEN_SIZES, STORY_STAGE_SCALE } from '../../../src/config';
import { EVENINGS } from '../../../src/data/alley/evenings';
import { SEAT_STORIES } from '../../../src/data/alley/seatStories';
import { STORIES, STORY_IDS } from '../../../src/data/story';
import { SPOTS } from '../../../src/scenes/story/stageLayout';
import { cutViewLeft } from '../../../src/scenes/story/stageView';

/** 가로 화면에서 말하는 사람의 큰 그림이 차지하는 자리의 오른쪽 끝. 무대 좌표 */
const SPEAKER_RIGHT = 90;
const FACE_HALF_WIDTH = 12;
/** 그림에서 칠해진 데까지의 폭의 절반 */
const DAON_HALF_WIDTH = 14;
const SAEMI_HALF_WIDTH = 20;

describe('이야기 장면의 자리', () => {
  it('가로 화면에서 말하는 사람의 큰 그림이 무대에 있는 사람의 얼굴을 가리지 않는다', () => {
    const stories = STORY_IDS.flatMap((id) => STORIES[id].cuts);
    const cuts = [...stories, ...EVENINGS.flat(), ...Object.values(SEAT_STORIES)];
    const actors = cuts.flatMap((cut) => cut.actors);
    const hidden = actors.filter(
      ({ spot }) => SPOTS[spot].centerX - FACE_HALF_WIDTH < SPEAKER_RIGHT,
    );
    expect(hidden).toEqual([]);
  });

  it('엔딩의 마지막 장면은 세로 화면에도 세 사람이 다 들어온다', () => {
    const viewWidth = SCREEN_SIZES.tall.width / STORY_STAGE_SCALE;
    const lastCut = STORIES.ending.cuts.at(-1);
    if (!lastCut) throw new Error('엔딩에 장면이 없다');
    const viewLeft = cutViewLeft(lastCut, viewWidth);
    const positions = lastCut.actors.map(({ spot }) => SPOTS[spot].centerX - viewLeft);
    expect(positions).toHaveLength(3);
    expect(Math.min(...positions)).toBeGreaterThanOrEqual(DAON_HALF_WIDTH);
    expect(Math.max(...positions)).toBeLessThanOrEqual(viewWidth - SAEMI_HALF_WIDTH);
  });
});
