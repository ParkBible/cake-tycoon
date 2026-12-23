import { describe, expect, it } from 'vitest';
import { isCount, isRecord, parseJson } from '../../src/core/validate';

describe('isRecord', () => {
  it('배열과 null은 객체로 치지 않는다', () => {
    expect(isRecord({ coins: 1 })).toBe(true);
    expect(isRecord([])).toBe(false);
    expect(isRecord(null)).toBe(false);
    expect(isRecord('글자')).toBe(false);
  });
});

describe('isCount', () => {
  it('0 이상의 정수만 받는다', () => {
    expect(isCount(0)).toBe(true);
    expect(isCount(120)).toBe(true);
    for (const value of [-1, 1.5, NaN, Infinity, '1', null]) expect(isCount(value)).toBe(false);
  });
});

describe('parseJson', () => {
  it('글자를 값으로 바꾼다', () => {
    expect(parseJson('{"coins":1}')).toEqual({ coins: 1 });
  });

  it('없거나 깨진 글자는 오류 대신 null이 된다', () => {
    for (const text of [null, '', '{"coins":', 'undefined']) expect(parseJson(text)).toBeNull();
  });
});
