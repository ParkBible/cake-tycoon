import { PALETTE } from '../../art/palette.ts';

/** 픽셀 아트 팔레트의 색. 그림과 나란히 놓이는 것(진행 막대 등)을 코드로 칠할 때 쓴다 */
export function paletteColor(pixel: keyof typeof PALETTE): number {
  return Number.parseInt(PALETTE[pixel].slice(1), 16);
}

// 여러 화면이 같이 쓰는 색. 임시 색이고 M5에서 픽셀 아트 팔레트로 바꾼다

export const UI_COLORS = {
  background: 0xffe6ee,
  border: 0xd9a0b4,
  button: 0xfff8fb,
  /** 지금 볼 곳을 가리키는 테두리 */
  accent: 0xc2456e,
  starFull: 0xffc845,
  starEmpty: 0xe6c3cc,
} as const;

export const TEXT_COLORS = {
  normal: '#5a3a48',
  /** 화면 제목과 눈에 띄어야 할 글자 */
  accent: '#c2456e',
  earned: '#c07800',
  angry: '#d0304a',
} as const;

/** 사람 살색. 얼굴과 짚어 주는 손이 같이 쓴다 */
export const SKIN_COLOR = 0xf5d0b0;

/** 누를 수 없는 것을 흐리게 그리는 정도 */
export const DISABLED_ALPHA = 0.4;
