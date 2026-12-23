import { describe, expect, it } from 'vitest';
import { PixelCanvas } from '../../art/canvas.ts';

describe('PixelCanvas', () => {
  it('바탕을 따로 정하지 않으면 투명하다', () => {
    expect(new PixelCanvas(3, 1).toRows()).toEqual(['...']);
    expect(new PixelCanvas(3, 1, 'A').toRows()).toEqual(['AAA']);
  });

  it('네모를 정한 자리에 칠한다', () => {
    expect(new PixelCanvas(4, 3).rect(1, 1, 2, 1, 'A').toRows()).toEqual(['....', '.AA.', '....']);
  });

  it('둥근 네모는 네 귀퉁이만 계단처럼 깎는다', () => {
    expect(new PixelCanvas(6, 5).roundRect(0, 0, 6, 5, 'A', 2).toRows()).toEqual([
      '..AA..',
      '.AAAA.',
      'AAAAAA',
      '.AAAA.',
      '..AA..',
    ]);
  });

  it('아치는 위쪽만 반원으로 둥글다', () => {
    expect(new PixelCanvas(8, 6).arch(0, 0, 8, 6, 'A').toRows()).toEqual([
      '..AAAA..',
      '.AAAAAA.',
      'AAAAAAAA',
      'AAAAAAAA',
      'AAAAAAAA',
      'AAAAAAAA',
    ]);
  });

  it('아치는 너비가 홀수여도 좌우가 똑같다', () => {
    expect(new PixelCanvas(7, 5).arch(0, 0, 7, 5, 'A').toRows()).toEqual([
      '..AAA..',
      '.AAAAA.',
      'AAAAAAA',
      'AAAAAAA',
      'AAAAAAA',
    ]);
  });

  it('동그라미는 네모에 꽉 차고 위아래와 좌우가 똑같다', () => {
    expect(new PixelCanvas(6, 6).ellipse(0, 0, 6, 6, 'A').toRows()).toEqual([
      '.AAAA.',
      'AAAAAA',
      'AAAAAA',
      'AAAAAA',
      'AAAAAA',
      '.AAAA.',
    ]);
  });

  it('맨 윗줄을 0보다 위로 잡으면 이미 쓰던 좌표를 그대로 두고 그 위로 더 그릴 수 있다', () => {
    const canvas = new PixelCanvas(3, 3, 'A', -2);
    expect(canvas.rect(0, -2, 3, 1, 'B').stamp(['C'], 1, 0).toRows()).toEqual([
      'BBB',
      'AAA',
      'ACA',
    ]);
    expect(() => canvas.rect(0, 1, 1, 1, 'B')).toThrow();
  });

  it('얹은 그림의 투명한 칸은 뒤 그림을 지우지 않는다', () => {
    const canvas = new PixelCanvas(3, 2, 'A').stamp(['B.', '.B'], 1, 0);
    expect(canvas.toRows()).toEqual(['ABA', 'AAB']);
  });

  it('도화지 밖에 그리면 어디인지 알려 준다', () => {
    const canvas = new PixelCanvas(2, 2);
    expect(() => canvas.rect(1, 0, 2, 1, 'A')).toThrow('(2, 0)');
    expect(() => canvas.rect(-1, 0, 1, 1, 'A')).toThrow('(-1, 0)');
    expect(() => canvas.rect(0, 2, 1, 1, 'A')).toThrow('(0, 2)');
  });

  it('반 칸짜리 좌표에 그리면 그림이 사라지지 않고 오류가 난다', () => {
    const canvas = new PixelCanvas(2, 2);
    expect(() => canvas.rect(0.5, 0, 1, 1, 'A')).toThrow('(0.5, 0)');
    expect(() => canvas.rect(0, 0.5, 1, 1, 'A')).toThrow('(0, 0.5)');
  });
});
