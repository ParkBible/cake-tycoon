import { describe, expect, it } from 'vitest';
import { binarizeAlpha } from '../../src/display/binarizeAlpha';

describe('binarizeAlpha', () => {
  it('기준 이상으로 불투명한 픽셀은 완전히 불투명하게, 옅은 픽셀은 완전히 투명하게 만든다', () => {
    const rgba = new Uint8ClampedArray([
      ...[10, 20, 30, 200],
      ...[10, 20, 30, 128],
      ...[10, 20, 30, 127],
      ...[10, 20, 30, 0],
    ]);
    binarizeAlpha(rgba, 128);
    expect([rgba[3], rgba[7], rgba[11], rgba[15]]).toEqual([255, 255, 0, 0]);
  });

  it('색(RGB)은 건드리지 않는다', () => {
    const rgba = new Uint8ClampedArray([194, 69, 110, 180]);
    binarizeAlpha(rgba, 128);
    expect([...rgba]).toEqual([194, 69, 110, 255]);
  });
});
