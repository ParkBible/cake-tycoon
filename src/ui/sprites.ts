import type { ScreenShape } from '../config';
import type { AbilityId } from '../data/abilities';
import type {
  AlleyMark,
  AlleyPersonId,
  AlleyPose,
  BoriPose,
  FighterPose,
  FoePose,
  FolkId,
  FolkMood,
  GangId,
  RepairState,
  WalkFrame,
} from '../data/alley/cast';
import type { Cut, Direction, LemonShade } from '../data/alley/prep';
import type { RoomId } from '../data/alley/rooms';
import type { SeatPartId } from '../data/alley/windowSeat';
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
  alertBubble: 'order-bubble-alert',
  temperMark: 'temper-mark',
  temperFull: 'temper-full',
  temperEmpty: 'temper-empty',
  heartFull: 'heart-full',
  heartEmpty: 'heart-empty',
  heartPiece: (side: 'left' | 'right') => `heart-${side}-piece`,

  icedTea: 'iced-tea',
  /** 냉차 잔. step은 0부터 GLASS_STEPS까지 */
  teaGlass: (step: number | 'spilled') => `tea-glass-${step}`,
  teaFlask: 'tea-flask',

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
  seatPart: (id: SeatPartId) => `seat-${id}`,
  lemonCake: (form: LemonCake) => `lemon-cake-${form}`,
  cake: 'cake',

  alleyBackdrop: 'stage-alley',
  /** 행인보다 앞에 놓인 의자와 가로등. 배경에 겹쳐 놓는다 */
  alleyFront: 'stage-alley-front',
  alleyPerson: (id: AlleyPersonId, pose: AlleyPose) => `alley-${id}-${pose}`,
  /** 골목 사람이 말할 때 나오는 큰 그림 */
  folkStanding: (id: FolkId, mood: FolkMood) => `standing-${id}-${mood}`,
  minguFight: (pose: FighterPose) => `fight-mingu-${pose}`,
  foe: (id: GangId, pose: FoePose) => `fight-${id}-${pose}`,
  fleeing: (id: GangId, frame: WalkFrame) => `alley-${id}-flee-${frame}`,
  bori: (pose: BoriPose) => `bori-${pose}`,
  kitten: 'kitten',
  truck: 'alley-truck',
  teaSign: (state: RepairState) => `alley-sign-${state}`,
  flowerPot: (state: RepairState) => `alley-pot-${state}`,
  bundle: 'alley-bundle',
  watermelonBox: 'alley-box',
  puddle: 'alley-puddle',
  alleyMark: (mark: AlleyMark) => `alley-mark-${mark}`,
  /** 건물 안. 우리 가게는 창가 자리(seatPart)를 산 만큼 따로 얹는다 */
  roomBackdrop: (id: RoomId) => (id === 'shop' ? 'stage-shop-morning' : `stage-${id}`),
  /** 사람을 가리는 탁자와 계산대. 건물 안 그림에 겹쳐 놓는다 */
  roomFurniture: (id: RoomId) => `stage-${id}-furniture`,
  /** 찻집에서 우리는 찻잔. shade는 찻물이 몇 번째 빛깔인지 (data/alley/brewing.ts) */
  teaCup: (shade: number) => `tea-cup-${shade}`,
  teaStrip: 'tea-strip',
  /** 재료 손질. thickness는 크림이 몇 단계나 되직해졌는지, faces는 다 간 레몬 면의 수 */
  prepBowl: (thickness: number) => `prep-bowl-${thickness}`,
  prepWhisk: 'prep-whisk',
  prepSpatter: 'prep-spatter',
  prepGrater: 'prep-grater',
  prepLemon: (shade: LemonShade) => `prep-lemon-${shade}`,
  prepZest: (faces: number) => `prep-zest-${faces}`,
  prepBoard: 'prep-board',
  prepBerry: (tip: Direction, form: 'whole' | Cut) => `prep-berry-${tip}-${form}`,
  sunUp: 'sun-up',
  sunDown: 'sun-down',
  abilityIcon: (id: AbilityId) => `ability-${id}`,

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
