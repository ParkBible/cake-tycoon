import { describe, expect, it } from 'vitest';
import { SCREEN_SIZES, type ScreenShape } from '../../src/config';
import { pickScreenShape } from '../../src/display/screenShape';
import { computeZoom } from '../../src/display/zoom';

/** 창에 꽉 채웠을 때의 배율. 클수록 게임이 크게 보인다 */
function filledZoom(shape: ScreenShape, viewWidth: number, viewHeight: number): number {
  const { width, height } = SCREEN_SIZES[shape];
  return computeZoom({
    viewWidth,
    viewHeight,
    devicePixelRatio: 1,
    gameWidth: width,
    gameHeight: height,
    isTouchDevice: true,
  });
}

describe('pickScreenShape', () => {
  it('휴대폰을 세로로 들면 세로 배치를 쓴다', () => {
    expect(pickScreenShape(393, 659)).toBe('tall');
  });

  it('휴대폰을 가로로 들면 가로 배치를 쓴다', () => {
    expect(pickScreenShape(734, 343)).toBe('wide');
  });

  it('정사각형 창에서는 가로 배치를 쓴다', () => {
    expect(pickScreenShape(800, 800)).toBe('wide');
  });

  it.each([
    [768, 1024],
    [1024, 768],
    [900, 1000],
    [1000, 900],
  ])('%i×%i 창에서 고른 배치가 다른 배치보다 크게 보인다', (viewWidth, viewHeight) => {
    const shape = pickScreenShape(viewWidth, viewHeight);
    const other = shape === 'wide' ? 'tall' : 'wide';
    expect(filledZoom(shape, viewWidth, viewHeight)).toBeGreaterThan(
      filledZoom(other, viewWidth, viewHeight),
    );
  });
});
