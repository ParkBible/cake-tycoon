import { describe, expect, it } from 'vitest';
import { faceOf } from '../../src/ui/faces';

describe('faceOf', () => {
  it('민구와 다온은 장소에 맞는 옷을 입은 얼굴이 나온다', () => {
    const mingu = { speaker: 'mingu', mood: 'sad' } as const;
    expect(faceOf(mingu, 'arena')).toBe('face-mingu-fighter-sad');
    expect(faceOf(mingu, 'ward')).toBe('face-mingu-patient-sad');
    expect(faceOf(mingu, 'rainy-night')).toBe('face-mingu-apron-sad');

    const daon = { speaker: 'daon', mood: 'laugh' } as const;
    expect(faceOf(daon, 'ward')).toBe('face-daon-patient-laugh');
    expect(faceOf(daon, 'warm-night')).toBe('face-daon-dress-laugh');
  });

  it('새미는 어디서나 같은 옷이다', () => {
    const saemi = { speaker: 'saemi', mood: 'worried' } as const;
    expect(faceOf(saemi, 'ward')).toBe('face-saemi-worried');
    expect(faceOf(saemi, 'shop')).toBe('face-saemi-worried');
  });

  it('해설과 아직 정체를 숨긴 사람은 얼굴을 보여 주지 않는다', () => {
    expect(faceOf({ speaker: null }, 'arena')).toBeNull();
    expect(faceOf({ speaker: 'stranger' }, 'rainy-night')).toBeNull();
  });
});
