import { describe, expect, it } from 'vitest';
import { isShrunkByKeyboard } from '../../src/display/keyboardResize';

const PORTRAIT = { width: 393, height: 660 };
const LANDSCAPE = { width: 734, height: 340 };

describe('isShrunkByKeyboard', () => {
  it('폭은 그대로인데 낮아졌으면 키보드가 올라온 것이다', () => {
    expect(isShrunkByKeyboard(PORTRAIT, { width: 393, height: 330 })).toBe(true);
    expect(isShrunkByKeyboard(LANDSCAPE, { width: 734, height: 150 })).toBe(true);
  });

  it('키보드가 닫혀 원래 높이로 돌아오면 키보드 때문이 아니다', () => {
    expect(isShrunkByKeyboard(PORTRAIT, PORTRAIT)).toBe(false);
  });

  it('주소창이 숨어서 창이 더 높아진 것은 키보드 때문이 아니다', () => {
    expect(isShrunkByKeyboard(PORTRAIT, { width: 393, height: 720 })).toBe(false);
  });

  it('치는 도중에 휴대폰을 돌리면 키보드 때문이 아니다', () => {
    expect(isShrunkByKeyboard(PORTRAIT, LANDSCAPE)).toBe(false);
    expect(isShrunkByKeyboard(LANDSCAPE, PORTRAIT)).toBe(false);
  });
});
