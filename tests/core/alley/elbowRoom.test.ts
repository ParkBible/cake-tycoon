import { describe, expect, it } from 'vitest';
import { asideX, besideX, isRoomy } from '../../../src/core/alley/elbowRoom';
import { ELBOW_ROOM, TALK_DISTANCE, WALK_RANGE } from '../../../src/data/alley/street';

describe('elbowRoom', () => {
  it('누가 선 자리에서 어깨너비만큼 떨어져야 빈자리다', () => {
    expect(isRoomy(300, [])).toBe(true);
    expect(isRoomy(300, [300 + ELBOW_ROOM])).toBe(true);
    expect(isRoomy(300, [300 + ELBOW_ROOM - 1])).toBe(false);
  });

  it('말을 걸 때는 오던 쪽에 서고, 거기 누가 있으면 반대쪽에 선다', () => {
    expect(besideX(300, 100, [300])).toBe(300 - TALK_DISTANCE);
    expect(besideX(300, 500, [300])).toBe(300 + TALK_DISTANCE);
    expect(besideX(300, 100, [300, 300 - TALK_DISTANCE])).toBe(300 + TALK_DISTANCE);
  });

  it('양쪽에 다 누가 있으면 오던 쪽에 선다', () => {
    const takenXs = [300 - TALK_DISTANCE, 300, 300 + TALK_DISTANCE];
    expect(besideX(300, 100, takenXs)).toBe(300 - TALK_DISTANCE);
  });

  it('겹치면 가장 가까운 빈자리로 비키고, 안 겹치면 그대로 있는다', () => {
    expect(asideX(305, [300])).toBe(300 + ELBOW_ROOM);
    expect(asideX(295, [300])).toBe(300 - ELBOW_ROOM);
    expect(asideX(300 + ELBOW_ROOM, [300])).toBeNull();
  });

  it('골목 끝을 넘어서 비키지는 않는다', () => {
    const { min } = WALK_RANGE;
    expect(asideX(min, [min + 1])).toBe(min + 1 + ELBOW_ROOM);
  });
});
