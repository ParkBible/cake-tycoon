import { describe, expect, it } from 'vitest';
import { computeZoom } from '../../src/display/zoom';

const game = { gameWidth: 640, gameHeight: 360, isTouchDevice: false };
const phone = { ...game, isTouchDevice: true };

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

  it('휴대폰 가로 화면이 기준보다 조금 낮으면 정수로 줄이지 않고 화면에 꽉 차게 키운다', () => {
    // 아이폰 15 Pro 가로 (주소창 제외 734×343, 밀도 3): 정수면 2배(화면의 70%)뿐이라 꽉 채운다
    const zoom = computeZoom({ viewWidth: 734, viewHeight: 343, devicePixelRatio: 3, ...phone });
    expect(zoom).toBeCloseTo(343 / game.gameHeight);
  });

  it('휴대폰 세로 화면에서도 가로 폭에 꽉 차게 키운다', () => {
    const zoom = computeZoom({ viewWidth: 393, viewHeight: 659, devicePixelRatio: 3, ...phone });
    expect(zoom).toBeCloseTo(393 / game.gameWidth);
  });

  it('정수 배율이 화면을 충분히 채우면 휴대폰에서도 정수 배율을 지킨다', () => {
    // 갤럭시 S24 가로 (780×360, 밀도 3): 딱 3배라 그대로
    expect(computeZoom({ viewWidth: 780, viewHeight: 360, devicePixelRatio: 3, ...phone })).toBe(1);
  });

  it('데스크톱은 레티나라도 덜 채우더라도 정수 배율을 지킨다', () => {
    // 맥북 프로 14 최대화 창 (1512×857, 밀도 2): 꽉 채우면 기기 픽셀 4.725배라 4배(CSS 2배)로
    const input = { viewWidth: 1512, viewHeight: 857, devicePixelRatio: 2 };
    expect(computeZoom({ ...input, ...game })).toBe(2);
    expect(computeZoom({ ...input, ...phone })).toBeCloseTo(1512 / game.gameWidth);
  });
});
