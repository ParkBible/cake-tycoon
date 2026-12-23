import { DEFAULT_SHOP_NAME, MAX_SHOP_NAME_WIDTH } from '../data/shopName';
import type { SaveData } from './save';

/**
 * 픽셀 폰트로 그릴 수 없거나 간판을 망가뜨리는 글자.
 * 보이지 않는 글자(C), 앞 글자 위에 겹쳐 쌓이는 기호(M), 그림 이모지. ♥와 ★는 폰트에 있어서 남긴다
 */
const UNUSABLE = /[\p{C}\p{M}\p{Emoji_Presentation}]/gu;
/** 라틴 문자의 끝. 여기까지는 한글의 절반 폭으로 센다 */
const LAST_NARROW_CODE_POINT = 0x24f;

/** 대본에서 가게 이름이 들어갈 자리 */
const PLACEHOLDER = '{shop}';

function charWidth(char: string): number {
  return (char.codePointAt(0) ?? 0) <= LAST_NARROW_CODE_POINT ? 1 : 2;
}

/** 치는 중인 이름에서 못 쓰는 글자와 간판을 넘치는 글자를 뺀다. 낱말 사이를 띄울 수 있게 끝의 빈칸은 남긴다 */
export function clipShopName(text: string): string {
  // 맥에서 복사한 한글은 자음과 모음이 따로 떨어져 있을 수 있어서 먼저 합친다
  const usable = text.normalize('NFC').replace(UNUSABLE, '');
  let width = 0;
  let name = '';
  for (const char of usable) {
    width += charWidth(char);
    if (width > MAX_SHOP_NAME_WIDTH) break;
    name += char;
  }
  return name;
}

/** 다 친 이름을 간판에 달 이름으로 다듬는다. 비어 있으면 기본 이름 */
export function finishShopName(text: string): string {
  return clipShopName(text.replace(/\s+/gu, ' ').trim()).trim() || DEFAULT_SHOP_NAME.sign;
}

/** 지은 이름을 기록에 남긴다 */
export function nameShop(save: SaveData, text: string): SaveData {
  return { ...save, shopName: finishShopName(text) };
}

/** 간판에 쓰는 이름. null이면 아직 안 지은 것 */
export function signName(shopName: string | null): string {
  return shopName ?? DEFAULT_SHOP_NAME.sign;
}

/** 우리말 문장 속에서 부르는 이름 */
export function spokenName(shopName: string | null): string {
  const name = signName(shopName);
  return name === DEFAULT_SHOP_NAME.sign ? DEFAULT_SHOP_NAME.spoken : name;
}

/** 대사 속 {shop} 자리에 가게 이름을 넣는다 */
export function fillShopName(text: string, shopName: string | null): string {
  // 바꿀 글자를 함수로 넘겨야 이름에 든 $가 특별한 기호로 읽히지 않는다
  return text.replaceAll(PLACEHOLDER, () => spokenName(shopName));
}
