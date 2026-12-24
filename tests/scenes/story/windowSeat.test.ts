import { describe, expect, it } from 'vitest';
import { SEAT_PIECES } from '../../../src/data/alley/windowSeat';
import { partsBehind, partsInFront } from '../../../src/scenes/story/windowSeat';

const idsAt = (level: number, isReserved = false) =>
  [partsBehind, partsInFront].flatMap((parts) => parts({ level, isReserved }).map(({ id }) => id));

describe('창가 자리에 놓이는 것', () => {
  it('산 만큼만 새것으로 바뀌고, 낡은 것은 바뀔 때 치운다', () => {
    expect(idsAt(0)).toEqual(['old-chair', 'old-table']);
    expect(idsAt(1)).toEqual(['old-chair', 'table']);
    expect(idsAt(2)).toEqual(['chair', 'chair', 'table']);
    expect(idsAt(SEAT_PIECES.length)).toEqual(['curtain', 'lamp', 'chair', 'chair', 'table']);
  });

  it('"예약" 종이는 탁자보다 앞에 선다', () => {
    expect(idsAt(0, true).slice(-2)).toEqual(['old-table', 'card']);
  });
});
