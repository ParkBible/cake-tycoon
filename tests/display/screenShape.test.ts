import { describe, expect, it } from 'vitest';
import { SCREEN_SIZES, type ScreenShape, type Size } from '../../src/config';
import { pickScreenShape } from '../../src/display/screenShape';
import { computeZoom } from '../../src/display/zoom';

/** 창에 꽉 채웠을 때의 배율. 클수록 게임이 크게 보인다 */
function filledZoom(shape: ScreenShape, view: Size): number {
  const { width, height } = SCREEN_SIZES[shape];
  return computeZoom({
    viewWidth: view.width,
    viewHeight: view.height,
    devicePixelRatio: 1,
    gameWidth: width,
    gameHeight: height,
    isTouchDevice: true,
  });
}

describe('pickScreenShape', () => {
  it('휴대폰을 세로로 들면 세로 배치를 쓴다', () => {
    expect(pickScreenShape({ width: 393, height: 659 })).toBe('tall');
  });

  it('휴대폰을 가로로 들면 가로 배치를 쓴다', () => {
    expect(pickScreenShape({ width: 734, height: 343 })).toBe('wide');
  });

  it('정사각형 창에서는 가로 배치를 쓴다', () => {
    expect(pickScreenShape({ width: 800, height: 800 })).toBe('wide');
  });

  it.each([
    [768, 1024],
    [1024, 768],
    [900, 1000],
    [1000, 900],
  ])('%i×%i 창에서 고른 배치가 다른 배치보다 크게 보인다', (width, height) => {
    const shape = pickScreenShape({ width, height });
    const other = shape === 'wide' ? 'tall' : 'wide';
    expect(filledZoom(shape, { width, height })).toBeGreaterThan(
      filledZoom(other, { width, height }),
    );
  });
});
