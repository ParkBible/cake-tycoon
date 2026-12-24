import { describe, expect, it } from 'vitest';
import { cuesFor } from '../../src/audio/dayCues';
import type { DayEvent } from '../../src/core/day';
import { CAKE_FLIGHT_MS } from '../../src/data/effects';
import { GLASS_STEPS } from '../../src/data/glass';
import { COMBO_SEMITONES, POUR_SEMITONES } from '../../src/data/sfx';

const cake = { sheet: 'vanilla', cream: 'fresh', topping: null } as const;
const served = (streak: number) =>
  ({ type: 'served', seat: 0, plate: 0, cake, earned: 20, streak }) as const;

describe('장사 중에 나는 소리', () => {
  it('처음 내줄 때는 내주기 소리, 이어서 내주면 콤보 소리가 난다', () => {
    expect(cuesFor(served(1))[0]).toEqual({ id: 'serve' });
    expect(cuesFor(served(2))[0]).toEqual({ id: 'combo', semitones: COMBO_SEMITONES[0] });
  });

  it('콤보가 이어질수록 높아지다가 맨 끝 음에서 머문다', () => {
    const highest = COMBO_SEMITONES.at(-1);
    const lastStep = COMBO_SEMITONES.length + 1;

    expect(cuesFor(served(3))[0]?.semitones).toBe(COMBO_SEMITONES[1]);
    expect(cuesFor(served(lastStep))[0]?.semitones).toBe(highest);
    expect(cuesFor(served(lastStep + 10))[0]?.semitones).toBe(highest);
  });

  it('돈 소리는 날아간 케이크가 손님에게 닿을 때 난다', () => {
    const coin = cuesFor(served(1)).find(({ id }) => id === 'coin');
    expect(coin?.delaySec).toBe(CAKE_FLIGHT_MS / 1000);
  });

  it('먹튀 손님에게 내줄 때는 돈 소리가 안 나고, 잡으면 난다', () => {
    const idsFor = (event: DayEvent) => cuesFor(event).map(({ id }) => id);
    expect(idsFor({ ...served(1), earned: null })).toEqual(['serve']);
    expect(idsFor({ type: 'caught', seat: 0, earned: 60 })).toContain('coin');
  });

  it('냉차는 찰수록 높은 소리가 나고, 알맞게 차면 다른 소리로 알린다', () => {
    const pitchAt = (step: number) => cuesFor({ type: 'tea-rising', step })[0]?.semitones;
    expect(pitchAt(1)).toBe(POUR_SEMITONES[0]);
    expect(pitchAt(GLASS_STEPS)).toBe(POUR_SEMITONES.at(-1));
    expect(cuesFor({ type: 'tea-enough' })).toEqual([{ id: 'enough' }]);
  });

  it('부탁을 해냈을 때만 부탁 소리가 난다', () => {
    expect(cuesFor({ type: 'favor-done', reward: 50 })).toEqual([{ id: 'favor' }]);
    expect(cuesFor({ type: 'favor-failed' })).toEqual([]);
  });

  it('문을 닫을 때처럼 화면 연출만 있는 일에는 소리가 없다', () => {
    expect(cuesFor({ type: 'closed' })).toEqual([]);
  });
});
