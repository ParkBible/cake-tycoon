import { describe, expect, it } from 'vitest';
import { computeZoom } from '../../src/display/zoom';

const game = { gameWidth: 640, gameHeight: 360 };

describe('computeZoom', () => {
  it('화면이 기준 해상도의 딱 2배면 2배로 키운다', () => {
    expect(computeZoom({ viewWidth: 1280, viewHeight: 720, devicePixelRatio: 1, ...game })).toBe(2);
  });

  it('2배와 3배 사이면 정수 배율인 2배로 내린다', () => {
    expect(computeZoom({ viewWidth: 1366, viewHeight: 768, devicePixelRatio: 1, ...game })).toBe(2);
  });

  it('가로세로 중 더 빡빡한 쪽에 맞춘다', () => {
    expect(computeZoom({ viewWidth: 1920, viewHeight: 960, devicePixelRatio: 1, ...game })).toBe(2);
  });

  it('레티나 화면은 기기 픽셀 기준 정수 배율을 CSS 배율로 되돌린다', () => {
    // 2880×1800 기기 픽셀 → 4배 → CSS로는 2배
    expect(computeZoom({ viewWidth: 1440, viewHeight: 900, devicePixelRatio: 2, ...game })).toBe(2);
  });

  it('휴대폰 가로 화면에서도 기기 픽셀이 정수로 떨어진다', () => {
    // 2532×1170 기기 픽셀 → 3배 → CSS로는 1배
    expect(computeZoom({ viewWidth: 844, viewHeight: 390, devicePixelRatio: 3, ...game })).toBe(1);
  });

  it('배율 125% 모니터에서는 CSS 배율이 정수가 아니어도 기기 픽셀은 정수다', () => {
    // 2400×1350 기기 픽셀 → 3배 → CSS로는 2.4배
    const zoom = computeZoom({
      viewWidth: 1920,
      viewHeight: 1080,
      devicePixelRatio: 1.25,
      ...game,
    });
    expect(zoom).toBeCloseTo(2.4);
    expect(zoom * 1.25).toBeCloseTo(3);
  });

  it('화면이 기준 해상도보다 작으면 화면에 들어가게 줄인다', () => {
    expect(computeZoom({ viewWidth: 480, viewHeight: 300, devicePixelRatio: 1, ...game })).toBe(
      0.75,
    );
  });
});
