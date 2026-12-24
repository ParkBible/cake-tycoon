/** 화면 배치의 종류. 창이 옆으로 넓으면 wide, 위아래로 길면 tall을 쓴다 (display/screenShape.ts) */
export const SCREEN_SHAPES = ['wide', 'tall'] as const;
export type ScreenShape = (typeof SCREEN_SHAPES)[number];

export interface Size {
  readonly width: number;
  readonly height: number;
}

/** 픽셀 아트 기준 해상도. 화면에는 키워서 보여 준다: 데스크톱은 정수 배율, 휴대폰은 꽉 차게 (display/zoom.ts) */
export const SCREEN_SIZES: Readonly<Record<ScreenShape, Size>> = {
  wide: { width: 640, height: 360 },
  tall: { width: 360, height: 640 },
};
/** 이야기 장면과 타이틀은 가까이 다가가서 보는 것처럼 배경과 사람을 이만큼 키운다. 배경 그림은 그만큼 작게 그린다 */
export const STORY_STAGE_SCALE = 2;
/**
 * 세로 화면에서 무대 위쪽으로 더 보이는 높이 (키우기 전 크기). 늘리면 사람이 화면에서 더 아래에 선다.
 * 배경 그림이 여기서 시작하니 바꾸면 npm run art를 다시 돌린다
 */
export const STORY_STAGE_HEADROOM = 100;

export const FONT_FAMILY = 'Galmuri11';
/** Galmuri11은 12px로 그려야 픽셀이 또렷하다. 크게 쓸 때는 글자 크기 대신 PixelText의 scale을 쓴다 */
export const FONT_SIZE = 12;

/**
 * 브라우저에 저장할 때 쓰는 이름. GitHub Pages에서는 같은 계정의 다른 페이지와 저장소를 같이 써서 게임 이름을 붙인다.
 * 바꾸면 예전 기록을 못 찾으니 바꾸지 않는다. 저장 형식이 바뀔 때는 이름 말고 core/save.ts의 version을 올린다
 */
export const SAVE_KEY = 'cake-tycoon/save';
/** 2판의 기록을 저장하는 이름. 1판의 기록은 지우지 않고 따로 둔다. SAVE_KEY와 같은 까닭으로 바꾸지 않는다 */
export const JOURNEY_KEY = 'cake-tycoon/journey';
/** 소리 크기 설정을 저장하는 이름. SAVE_KEY와 같은 까닭으로 바꾸지 않는다 */
export const SETTINGS_KEY = 'cake-tycoon/settings';
