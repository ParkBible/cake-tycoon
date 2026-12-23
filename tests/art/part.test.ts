import { describe, expect, it } from 'vitest';
import { colored, flipped, mirrored, moved, stackParts, type Part } from '../../art/part.ts';

const DOT: Part = { left: 0, top: 0, rows: ['A'] };
const CANVAS = { width: 3, height: 2, left: 0, top: 0 };

describe('mirrored', () => {
  it('왼쪽 반을 좌우로 펼쳐서 주어진 높이에 놓는다', () => {
    expect(mirrored(4, ['.A', 'AB'])).toEqual({ left: 0, top: 4, rows: ['.AA.', 'ABBA'] });
  });
});

describe('flipped', () => {
  it('모양을 뒤집어 몸 반대편의 같은 자리에 놓는다', () => {
    expect(flipped({ left: 1, top: 5, rows: ['AAB'] })).toEqual({
      left: 28,
      top: 5,
      rows: ['BAA'],
    });
  });

  it('두 번 뒤집으면 원래대로 돌아온다', () => {
    const arm: Part = { left: 6, top: 28, rows: ['MM.', 'MMm'] };
    expect(flipped(flipped(arm))).toEqual(arm);
  });

  it('너비가 다른 그림에서는 그 그림의 가운데를 축으로 뒤집는다', () => {
    expect(flipped({ left: 1, top: 0, rows: ['AB'] }, 10)).toEqual({
      left: 7,
      top: 0,
      rows: ['BA'],
    });
  });
});

describe('colored', () => {
  it('자리는 그대로 두고 색만 바꾼다', () => {
    expect(colored({ left: 1, top: 2, rows: ['AB'] }, { A: 'C' })).toEqual({
      left: 1,
      top: 2,
      rows: ['CB'],
    });
  });
});

describe('moved', () => {
  it('원래 자리에서 주어진 만큼 옮긴다', () => {
    expect(moved({ left: 1, top: 2, rows: ['A'] }, 3, -1)).toEqual({
      left: 4,
      top: 1,
      rows: ['A'],
    });
  });
});

describe('stackParts', () => {
  it('나중에 적은 조각이 위에 놓이고, 빈 칸으로는 아래 조각이 비친다', () => {
    const below: Part = { left: 0, top: 0, rows: ['AAA'] };
    const above: Part = { left: 0, top: 0, rows: ['B.B'] };
    expect(stackParts(CANVAS, [below, above])).toEqual(['BAB', '...']);
  });

  it('조각의 (0, 0)을 그림이 정한 자리에 놓는다', () => {
    expect(stackParts({ ...CANVAS, left: 1, top: 1 }, [DOT])).toEqual(['...', '.A.']);
  });
});
