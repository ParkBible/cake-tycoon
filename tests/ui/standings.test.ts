import { describe, expect, it } from 'vitest';
import { standingOf } from '../../src/ui/standings';

describe('standingOf', () => {
  it('민구와 다온은 장소에 맞는 옷을 입은 그림이 나온다', () => {
    const mingu = { speaker: 'mingu', mood: 'sad' } as const;
    expect(standingOf(mingu, 'arena')).toBe('standing-mingu-fighter-sad');
    expect(standingOf(mingu, 'ward')).toBe('standing-mingu-patient-sad');
    expect(standingOf(mingu, 'rainy-night')).toBe('standing-mingu-apron-sad');

    const daon = { speaker: 'daon', mood: 'laugh' } as const;
    expect(standingOf(daon, 'ward')).toBe('standing-daon-patient-laugh');
    expect(standingOf(daon, 'warm-night')).toBe('standing-daon-dress-laugh');
  });

  it('새미는 어디서나 같은 옷이다', () => {
    const saemi = { speaker: 'saemi', mood: 'worried' } as const;
    expect(standingOf(saemi, 'ward')).toBe('standing-saemi-worried');
    expect(standingOf(saemi, 'shop')).toBe('standing-saemi-worried');
  });

  it('해설과 아직 정체를 숨긴 사람은 그림을 보여 주지 않는다', () => {
    expect(standingOf({ speaker: null }, 'arena')).toBeNull();
    expect(standingOf({ speaker: 'stranger' }, 'rainy-night')).toBeNull();
  });
});
