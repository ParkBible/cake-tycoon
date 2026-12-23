import { describe, expect, it } from 'vitest';
import {
  drawOutline,
  flipRows,
  mirrorRows,
  patchRows,
  rasterize,
  recolor,
  validateSprite,
} from '../../art/sprite.ts';

const palette = { A: '#ff0000', B: '#00ff00' };
const OUTLINE = '#000000';

/** 한 픽셀의 RGBA. 투명이면 알파가 0 */
function pixelAt(raster: { width: number; rgba: Uint8Array }, x: number, y: number): number[] {
  const start = (y * raster.width + x) * 4;
  return [...raster.rgba.subarray(start, start + 4)];
}

describe('validateSprite', () => {
  it('줄 길이가 다르면 몇 번째 줄인지 알려 준다', () => {
    const sprite = { name: 't', outline: false, rows: ['AA', 'A'] };
    expect(() => validateSprite(sprite, palette)).toThrow('1번째 줄');
  });

  it('팔레트에 없는 글자를 찾아 준다', () => {
    const sprite = { name: 't', outline: false, rows: ['AZ'] };
    expect(() => validateSprite(sprite, palette)).toThrow("'Z'");
  });

  it('테두리를 두를 그림은 가장자리가 비어 있어야 한다', () => {
    const sprite = { name: 't', outline: true, rows: ['...', 'A..', '...'] };
    expect(() => validateSprite(sprite, palette)).toThrow('테두리');
  });
});

describe('rasterize', () => {
  it('글자를 팔레트 색으로, 점을 투명으로 칠한다', () => {
    const raster = rasterize({ name: 't', outline: false, rows: ['A.', '.B'] }, palette, OUTLINE);
    expect(pixelAt(raster, 0, 0)).toEqual([255, 0, 0, 255]);
    expect(pixelAt(raster, 1, 0)[3]).toBe(0);
    expect(pixelAt(raster, 1, 1)).toEqual([0, 255, 0, 255]);
  });

  it('테두리는 위·아래·왼쪽·오른쪽에만 두르고 대각선 모서리는 비운다', () => {
    const rows = ['...', '.A.', '...'];
    const raster = rasterize({ name: 't', outline: true, rows }, palette, OUTLINE);
    expect(pixelAt(raster, 1, 0)).toEqual([0, 0, 0, 255]);
    expect(pixelAt(raster, 0, 1)).toEqual([0, 0, 0, 255]);
    expect(pixelAt(raster, 0, 0)[3]).toBe(0);
  });
});

describe('drawOutline', () => {
  it('자동 테두리와 같은 자리에 테두리 글자를 적는다', () => {
    expect(drawOutline(['...', '.A.', '...'], 'B')).toEqual(['.B.', 'BAB', '.B.']);
  });

  it('그림이 끝에 닿아 있으면 그쪽에는 테두리를 두르지 않는다', () => {
    expect(drawOutline(['...', 'AA.'], 'B')).toEqual(['BB.', 'AAB']);
  });
});

describe('flipRows / mirrorRows / patchRows', () => {
  it('그림의 왼쪽과 오른쪽을 뒤집는다', () => {
    expect(flipRows(['AB.', '..C'])).toEqual(['.BA', 'C..']);
  });

  it('왼쪽 반을 좌우 대칭으로 펼친다', () => {
    expect(mirrorRows(['AB.'])).toEqual(['AB..BA']);
  });

  it('펼친 그림의 일부만 바꾸고, 그림 밖이면 에러를 낸다', () => {
    expect(patchRows(['....'], [{ x: 1, y: 0, pixels: 'AB' }])).toEqual(['.AB.']);
    expect(() => patchRows(['..'], [{ x: 1, y: 0, pixels: 'AB' }])).toThrow();
  });
});

describe('recolor', () => {
  it('정한 글자만 바꾸고 나머지와 투명 칸은 그대로 둔다', () => {
    expect(recolor(['A.B', 'BAA'], { A: 'C' })).toEqual(['C.B', 'BCC']);
  });

  it('바꾼 글자를 또 바꾸지 않아서 두 색을 맞바꿀 수 있다', () => {
    expect(recolor(['AB'], { A: 'B', B: 'A' })).toEqual(['BA']);
  });
});
