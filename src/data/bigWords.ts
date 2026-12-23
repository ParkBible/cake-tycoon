/** 화면 한가운데에 크게 띄우는 말. 그림(art/sprites/bigWords.ts)으로 만들어 두고 이 이름으로 부른다 */
export const BIG_WORD_IDS = ['ready', 'open', 'rush-hour', 'perfect'] as const;
export type BigWordId = (typeof BIG_WORD_IDS)[number];
