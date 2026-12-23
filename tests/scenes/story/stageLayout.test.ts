import { describe, expect, it } from 'vitest';
import { STORIES, STORY_IDS } from '../../../src/data/story';
import { SPOTS } from '../../../src/scenes/story/stageLayout';

/** 가로 화면에서 말하는 사람의 큰 그림이 차지하는 자리의 오른쪽 끝. 무대 좌표 */
const SPEAKER_RIGHT = 90;
const FACE_HALF_WIDTH = 12;

describe('이야기 장면의 자리', () => {
  it('가로 화면에서 말하는 사람의 큰 그림이 무대에 있는 사람의 얼굴을 가리지 않는다', () => {
    const actors = STORY_IDS.flatMap((id) => STORIES[id].cuts.flatMap((cut) => cut.actors));
    const hidden = actors.filter(
      ({ spot }) => SPOTS[spot].centerX - FACE_HALF_WIDTH < SPEAKER_RIGHT,
    );
    expect(hidden).toEqual([]);
  });
});
