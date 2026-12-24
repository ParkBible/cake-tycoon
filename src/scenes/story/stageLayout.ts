import type { BackdropId, SpotId } from '../../data/story';
import type { Decoration } from '../../data/upgrades';
import type { Rect } from '../../ui/rect';
import { SEAT_CAKE_PLACE } from './windowSeat';

// 이야기 장면 배치. 배경 그림(art/sprites/stage)과 같은 좌표로 적으면 StoryStage가 STORY_STAGE_SCALE배로 키운다.
// 벽은 84에서 끝난다. 가로 화면에는 320×180이 보이고, 142 아래는 대화창에 가리고,
// 왼쪽 90까지는 말하는 사람의 큰 그림이 앞에 선다 (ui/DialogBox.ts).
// 세로 화면에는 위아래로 더 보이고, 옆으로는 stageView.ts가 정한 만큼만 보인다

/** 그림의 아래쪽 가운데를 놓는 자리 */
export interface Place {
  readonly centerX: number;
  readonly bottom: number;
}

export interface Spot extends Place {
  /** 탁자 너머에 앉은 자리. 탁자보다 먼저 그려서 다리가 식탁보에 가린다 */
  readonly isBehindTable: boolean;
}

/** 선 사람의 발끝과 침대 발치 */
const FEET_Y = 112;

const standing = (centerX: number): Spot => ({ centerX, bottom: FEET_Y, isBehindTable: false });
/** 키가 달라도 얼굴이 식탁 위로 나오게 높이를 따로 정한다 */
const seated = (centerX: number, bottom: number): Spot => ({
  centerX,
  bottom,
  isBehindTable: true,
});

export const SPOTS: Readonly<Record<SpotId, Spot>> = {
  center: standing(160),
  left: standing(192),
  right: standing(232),
  // 침대 둘은 병실 배경에 그려진 머리맡(ward.ts의 BED_CENTER_XS)과 맞춘다
  'left-bed': standing(148),
  'right-bed': standing(256),
  bedside: standing(104),
  'window-seat': seated(118, 88),
  'opposite-seat': seated(174, 103),
  'beside-table': standing(222),
  door: standing(262),
  greeting: standing(212),
  'window-left': standing(72),
  'window-right': standing(185),
  'entry-front': standing(243),
  'entry-middle': standing(270),
  'entry-back': standing(296),
};

/** 배경마다 가구가 다르다 */
export interface Furniture {
  /** 창가 탁자. 병실 협탁처럼 배경에 그려진 것이면 null */
  readonly table: Place | null;
  /** 산 만큼만 꾸민 2판의 창가 자리가 놓이는 곳인지. 어디에 놓일지는 windowSeat.ts가 정한다 */
  readonly hasWindowSeat?: boolean;
  /** 케이크를 놓는 자리. 놓을 데가 없는 곳은 null */
  readonly cakePlace: Place | null;
  /** 상점에서 산 꾸미기 물건이 놓이는 곳인지 */
  readonly isDecorated: boolean;
  /** 가게 이름을 단 간판이 보이는 곳인지. 이름을 짓기 전의 가게 앞(shop-front)은 간판을 비워 둔다 */
  readonly hasSign: boolean;
}

/** 배경에 다 그려져 있어서 따로 놓을 것이 없는 곳 */
const BARE: Furniture = { table: null, cakePlace: null, isDecorated: false, hasSign: false };
const SHOP: Furniture = {
  table: { centerX: 146, bottom: 116 },
  cakePlace: { centerX: 132, bottom: 87 },
  isDecorated: true,
  hasSign: false,
};

export const FURNITURE: Readonly<Record<BackdropId, Furniture>> = {
  arena: BARE,
  ward: { ...BARE, cakePlace: { centerX: 202, bottom: 85 } },
  'shop-front': BARE,
  'night-street': { ...BARE, hasSign: true },
  shop: SHOP,
  'rainy-night': SHOP,
  'warm-night': SHOP,
  'shop-evening': { ...SHOP, table: null, cakePlace: SEAT_CAKE_PLACE, hasWindowSeat: true },
};

/** 샹들리에는 천장 띠(위쪽 12) 바로 아래에 매달린다 */
export const DECOR_PLACES: Readonly<Record<Decoration, Place>> = {
  'heart-pot': { centerX: 20, bottom: 92 },
  chandelier: { centerX: 239, bottom: 40 },
};

/**
 * 가게 이름을 적는 간판. 배경 그림(art/sprites/stage/shopBuilding.ts)의 빈 간판과 겹친다.
 * 24px 글자로 한글 8자나 영문 16자가 들어간다. W만 이어 쓴 것처럼 넓은 글자뿐인 이름은 끝이 잘린다.
 * 휴대폰 키보드가 화면 아래 절반을 가려도 보이게 위쪽에 둔다
 */
export const SIGN_BOARD: Rect = { left: 88, top: 17, width: 144, height: 15 };
