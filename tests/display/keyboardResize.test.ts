import { describe, expect, it } from 'vitest';
import { isOnlyShorter, pickShapeBehindKeyboard } from '../../src/display/keyboardResize';

const PORTRAIT = { width: 393, height: 660 };
const PORTRAIT_WITH_KEYBOARD = { width: 393, height: 330 };
const LANDSCAPE = { width: 734, height: 340 };
const LANDSCAPE_WITH_KEYBOARD = { width: 734, height: 150 };

describe('isOnlyShorter', () => {
  it('키보드가 올라오면 폭은 그대로고 높이만 준다', () => {
    expect(isOnlyShorter(PORTRAIT, PORTRAIT_WITH_KEYBOARD)).toBe(true);
    expect(isOnlyShorter(LANDSCAPE, LANDSCAPE_WITH_KEYBOARD)).toBe(true);
  });

  it('키보드가 닫혀 원래 높이로 돌아오면 줄어든 것이 아니다', () => {
    expect(isOnlyShorter(PORTRAIT, PORTRAIT)).toBe(false);
  });

  it('주소창이 숨어서 창이 더 높아지면 줄어든 것이 아니다', () => {
    expect(isOnlyShorter(PORTRAIT, { width: 393, height: 720 })).toBe(false);
  });

  it('휴대폰을 돌리면 폭도 같이 바뀐다', () => {
    expect(isOnlyShorter(PORTRAIT, LANDSCAPE_WITH_KEYBOARD)).toBe(false);
    expect(isOnlyShorter(LANDSCAPE, PORTRAIT_WITH_KEYBOARD)).toBe(false);
  });
});

describe('pickShapeBehindKeyboard', () => {
  it('키보드를 띄운 채 세로로 돌리면 창이 옆으로 길어도 세로 배치를 쓴다', () => {
    expect(pickShapeBehindKeyboard(LANDSCAPE, PORTRAIT_WITH_KEYBOARD, 'wide')).toBe('tall');
  });

  it('키보드를 띄운 채 가로로 돌리면 가로 배치를 쓴다', () => {
    expect(pickShapeBehindKeyboard(PORTRAIT, LANDSCAPE_WITH_KEYBOARD, 'tall')).toBe('wide');
  });

  it('돌리지 않고 키보드 높이만 달라지면 쓰던 배치를 그대로 쓴다', () => {
    const lowerKeyboard = { width: 393, height: 370 };
    expect(pickShapeBehindKeyboard(PORTRAIT_WITH_KEYBOARD, lowerKeyboard, 'tall')).toBe('tall');
  });
});
