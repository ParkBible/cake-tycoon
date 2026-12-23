/** 플레이어가 이름을 비워 두면 쓰는 이름. 이탈리아어로 '공주'라서 간판에는 영문, 대사에는 한글로 쓴다 */
export const DEFAULT_SHOP_NAME = { sign: 'Principessa', spoken: '프린치페사' } as const;

/** 간판에 들어가는 폭. 영문 한 글자를 1, 한글 한 글자를 2로 세서 영문 16자나 한글 8자까지 들어간다 */
export const MAX_SHOP_NAME_WIDTH = 16;

/**
 * 이름을 지을 때 새미가 하는 말. {shop}은 방금 지은 이름으로 바뀐다.
 * 대화창에는 두 줄까지 들어간다. 세로 화면에서 한 줄은 띄어쓰기를 빼고 한글 24자쯤이다
 */
export const NAMING_LINES = {
  ask: `간판이 비어 있잖아! 이름은 뭐로 할래?\n간판에 바로 적어 줘. 비워 두면 ${DEFAULT_SHOP_NAME.spoken}로 할게!`,
  askAgain: `간판 바꿔 달게? 좋아! 새 이름을 적어 줘.\n비워 두면 ${DEFAULT_SHOP_NAME.spoken}로 할게!`,
  confirm: '{shop}! 이 이름으로 간판 달까?\n날짜 고르기에서 언제든 바꿀 수 있어.',
} as const;
