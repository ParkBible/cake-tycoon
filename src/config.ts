/** 픽셀 아트 기준 해상도. 화면에는 키워서 보여 준다: 데스크톱은 정수 배율, 휴대폰은 꽉 차게 (display/zoom.ts) */
export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 360;
/** 이야기 장면과 타이틀은 가까이 다가가서 보는 것처럼 배경과 사람을 이만큼 키운다. 배경 그림은 그만큼 작게 그린다 */
export const STORY_STAGE_SCALE = 2;

export const FONT_FAMILY = 'Galmuri11';
/** Galmuri11은 12px로 그려야 픽셀이 또렷하다. 크게 쓸 때는 글자 크기 대신 PixelText의 scale을 쓴다 */
export const FONT_SIZE = 12;

/**
 * 브라우저에 저장할 때 쓰는 이름. GitHub Pages에서는 같은 계정의 다른 페이지와 저장소를 같이 써서 게임 이름을 붙인다.
 * 바꾸면 예전 기록을 못 찾으니 바꾸지 않는다. 저장 형식이 바뀔 때는 이름 말고 core/save.ts의 version을 올린다
 */
export const SAVE_KEY = 'cake-tycoon/save';
/** 소리 크기 설정을 저장하는 이름. SAVE_KEY와 같은 까닭으로 바꾸지 않는다 */
export const SETTINGS_KEY = 'cake-tycoon/settings';
