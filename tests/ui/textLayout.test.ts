import { describe, expect, it } from 'vitest';
import { centeredTextY } from '../../src/ui/textLayout';

/** PixelText는 y에서 3px 아래에 11px짜리 글자를 그린다 (Galmuri11 12px을 브라우저에서 잰 값) */
const visibleTop = (y: number) => y + 3;
const GLYPH_HEIGHT = 11;

describe('centeredTextY', () => {
  it('눈에 보이는 글자의 위아래 여백이 똑같다', () => {
    const top = 100;
    const height = 41;
    const above = visibleTop(centeredTextY(top, height)) - top;
    expect(above).toBe(15);
    expect(height - above - GLYPH_HEIGHT).toBe(15);
  });

  it('딱 떨어지지 않아도 정수 픽셀에 놓고, 남는 1px은 아래에 둔다', () => {
    const above = visibleTop(centeredTextY(0, 28));
    expect(above).toBe(8);
    expect(28 - above - GLYPH_HEIGHT).toBe(9);
  });

  it('두 줄이면 두 줄을 합친 덩어리를 가운데에 둔다', () => {
    const above = visibleTop(centeredTextY(0, 41, 2));
    // 줄 간격 16px + 마지막 줄 11px = 27px
    expect(above).toBe(7);
    expect(41 - above - 27).toBe(7);
  });
});
