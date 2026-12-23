import { describe, expect, it } from 'vitest';
import { comboWord } from '../../src/data/bigWords';

describe('comboWord', () => {
  it('5번째부터 45번째까지 다섯 번마다 띄울 말이 있다', () => {
    expect(comboWord(5)).toBe('combo-5');
    expect(comboWord(10)).toBe('combo-10');
    expect(comboWord(45)).toBe('combo-45');
    expect(comboWord(50)).toBeNull();
  });

  it('그 사이에는 띄우지 않는다', () => {
    expect(comboWord(0)).toBeNull();
    expect(comboWord(4)).toBeNull();
    expect(comboWord(6)).toBeNull();
  });
});
