import type { ScreenShape } from '../config';
import type { BigWordId } from '../data/bigWords';
import type { CustomerLook, CustomerMood } from '../data/customers';
import type {
  DaonMood,
  DaonOutfit,
  DaonPose,
  MinguMood,
  MinguOutfit,
  MinguPose,
  SaemiMood,
  SaemiPose,
} from '../data/people';
import type { RainFrame } from '../data/rain';
import type { Anything, CreamId, SheetId, ToppingId } from '../data/recipes';
import type { BackdropId, LemonCake } from '../data/story';
import type { Decoration } from '../data/upgrades';

/**
 * 화면이 쓰는 그림 이름. 원본은 art/에 있고 PreloadScene이 이 이름으로 불러온다.
 * 이름마다 그림이 있는지는 tests/ui/sprites.test.ts가 확인한다
 */
export const SPRITE_KEYS = {
  cakeSheet: (id: SheetId | Anything) => `cake-sheet-${id}`,
  cakeCream: (id: CreamId | Anything) => `cake-cream-${id}`,
  cakeTopping: (id: ToppingId | Anything) => `cake-topping-${id}`,
  burntSheet: 'cake-sheet-burnt',

  sheetIcon: (id: SheetId) => `icon-sheet-${id}`,
  creamIcon: (id: CreamId) => `icon-cream-${id}`,
  toppingIcon: (id: ToppingId) => `icon-topping-${id}`,

  ovenOff: 'oven-off',
  ovenOn: 'oven-on',
  ovenWarning: 'oven-warning',
  cakeStand: 'cake-stand',
  trash: 'trash',

  customer: (look: CustomerLook, mood: CustomerMood) => `customer-${look}-${mood}`,
  orderBubble: 'order-bubble',
  orderBubbleWide: 'order-bubble-wide',
  heartFull: 'heart-full',
  heartEmpty: 'heart-empty',
  heartPiece: (side: 'left' | 'right') => `heart-${side}-piece`,

  shopWall: (shape: ScreenShape) => `shop-wall-${shape}`,
  shopKitchen: (shape: ScreenShape) => `shop-kitchen-${shape}`,
  decoration: (id: Decoration) => id,
  shopSignEnd: 'shop-sign-end',
  shopSignMiddle: 'shop-sign-middle',

  mingu: (pose: MinguPose) => `mingu-${pose}`,
  saemi: (pose: SaemiPose) => `saemi-${pose}`,
  daon: (pose: DaonPose) => `daon-${pose}`,
  minguStanding: (outfit: MinguOutfit, mood: MinguMood) => `standing-mingu-${outfit}-${mood}`,
  saemiStanding: (mood: SaemiMood) => `standing-saemi-${mood}`,
  daonStanding: (outfit: DaonOutfit, mood: DaonMood) => `standing-daon-${outfit}-${mood}`,

  stageBackdrop: (id: BackdropId) => `stage-${id}`,
  stageRain: (frame: RainFrame) => `stage-rain-${frame}`,
  stageTable: 'stage-table',
  lemonCake: (form: LemonCake) => `lemon-cake-${form}`,
  cake: 'cake',

  starFull: 'star-full',
  starEmpty: 'star-empty',
  bigStarFull: 'star-big-full',
  bigStarEmpty: 'star-big-empty',
  coin: 'coin',
  speaker: 'speaker',
  speakerMuted: 'speaker-muted',
  hand: 'hand',
  menuBackdrop: (shape: ScreenShape) => `menu-backdrop-${shape}`,

  titleBackdrop: 'title-backdrop',
  titleLogo: (shape: ScreenShape) => `title-logo-${shape}`,
  bigWord: (id: BigWordId) => `word-${id}`,
} as const;
