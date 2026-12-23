/** 콤보가 여기 적은 수에 닿을 때마다 띄운다. 가장 바쁜 날에 한 번도 실수하지 않으면 마흔 개 넘게 내준다 */
export const COMBO_CALLOUTS = [5, 10, 15, 20, 25, 30, 35, 40, 45] as const;
type ComboWordId = `combo-${(typeof COMBO_CALLOUTS)[number]}`;

export const PLAIN_WORD_IDS = ['ready', 'open', 'rush-hour', 'perfect'] as const;
export type PlainWordId = (typeof PLAIN_WORD_IDS)[number];

/** 오락실 게임처럼 크게 띄우는 말. 그림(art/sprites/bigWords.ts)으로 만들어 두고 이 이름으로 부른다 */
export type BigWordId = PlainWordId | ComboWordId;
export const COMBO_WORD_IDS = COMBO_CALLOUTS.map((streak): ComboWordId => `combo-${streak}`);
export const BIG_WORD_IDS: readonly BigWordId[] = [...PLAIN_WORD_IDS, ...COMBO_WORD_IDS];

/** 이만큼 이어졌을 때 띄울 말. 띄우지 않는 숫자면 null */
export function comboWord(streak: number): BigWordId | null {
  return COMBO_WORD_IDS.find((id) => id === `combo-${streak}`) ?? null;
}
