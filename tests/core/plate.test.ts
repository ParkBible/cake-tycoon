import { describe, expect, it } from 'vitest';
import { canAddCream, canAddTopping } from '../../src/core/plate';

const sheetOnly = { sheet: 'vanilla', cream: null, topping: null } as const;
const withCream = { ...sheetOnly, cream: 'fresh' } as const;
const finished = { ...withCream, topping: 'cherry' } as const;

describe('canAddCream', () => {
  it('시트만 올라간 접시에만 바를 수 있다', () => {
    expect(canAddCream(null)).toBe(false);
    expect(canAddCream(sheetOnly)).toBe(true);
    expect(canAddCream(withCream)).toBe(false);
  });
});

describe('canAddTopping', () => {
  it('크림까지 바른 접시에만 올릴 수 있다', () => {
    expect(canAddTopping(null)).toBe(false);
    expect(canAddTopping(sheetOnly)).toBe(false);
    expect(canAddTopping(withCream)).toBe(true);
    expect(canAddTopping(finished)).toBe(false);
  });
});
