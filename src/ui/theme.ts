import { PALETTE } from '../../art/palette.ts';

/** 픽셀 아트 팔레트의 색. 그림과 나란히 놓이는 것(진행 막대 등)을 코드로 칠할 때 쓴다 */
export function paletteColor(pixel: keyof typeof PALETTE): number {
  return Number.parseInt(PALETTE[pixel].slice(1), 16);
}

// 여러 화면이 같이 쓰는 색. 모두 art/palette.ts에서 고른다.
// index.html의 이름 적는 칸도 같은 색을 쓰니, 바꾸면 거기도 같이 바꾼다

export const UI_COLORS = {
  background: paletteColor('I'),
  /** 지금 볼 곳을 가리키는 테두리 */
  accent: paletteColor('q'),
} as const;

export const TEXT_COLORS = {
  normal: PALETTE.H,
  /** 화면 제목과 눈에 띄어야 할 글자 */
  accent: PALETTE.q,
  /** 동전 색(V)은 크림색 위에서 안 읽혀서 갈색을 쓴다 */
  earned: PALETTE.y,
  angry: PALETTE.q,
  /** 그림 위에 바로 얹는 글자의 테두리 */
  outline: PALETTE.C,
} as const;

/** 그림 위에 바로 얹는 글자의 테두리 굵기. 글자 바깥으로는 절반만 보인다 */
export const TEXT_OUTLINE_PX = 4;

/** 누를 수 없는 것의 글자와 그림을 흐리게 그리는 정도 */
export const DISABLED_ALPHA = 0.5;
