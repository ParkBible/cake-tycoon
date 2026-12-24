import { describe, expect, it } from 'vitest';
import { boriRestX, followMingu, rushToHelp } from '../../../src/core/alley/boriWalk';
import { Walker, type Heading } from '../../../src/core/alley/walker';
import { BORI, ENTER_DISTANCE } from '../../../src/data/alley/street';

const RANGE = { min: 0, max: 900 };
const at = (x: number, heading: Heading = 1) => new Walker(x, RANGE, heading);

describe('boriWalk', () => {
  it('민구 등 뒤에 앉고, 거기 누가 있으면 더 뒤에 앉는다', () => {
    const behindX = 400 - BORI.followDistance;
    expect(boriRestX(at(400), [])).toBe(behindX);
    expect(boriRestX(at(400, -1), [])).toBe(400 + BORI.followDistance);
    expect(boriRestX(at(400), [behindX])).toBe(400 - BORI.farDistance);
  });

  it('민구가 멀어지면 쫓아가고, 가까이 있으면 가만히 민구를 본다', () => {
    const far = at(400 - BORI.leashLength - 1);
    followMingu(far, at(400), []);
    expect(far.isWalking).toBe(true);

    const near = at(400 - BORI.followDistance, -1);
    followMingu(near, at(400), []);
    expect(near.isWalking).toBe(false);
    expect(near.heading).toBe(1);
  });

  it('앉은 자리에 누가 와서 서면 비켜 앉는다', () => {
    const bori = at(400 - BORI.followDistance);
    followMingu(bori, at(400), [bori.x]);
    expect(bori.isWalking).toBe(true);
  });

  it('도우러 갈 때 멀리 있었으면 화면 바로 밖에서부터 달려온다', () => {
    const far = at(850);
    rushToHelp(far, at(400), 420);
    expect(far.x).toBe(400 - ENTER_DISTANCE);
    expect(far.isWalking).toBe(true);

    const near = at(450);
    rushToHelp(near, at(400), 420);
    expect(near.x).toBe(450);
  });
});
