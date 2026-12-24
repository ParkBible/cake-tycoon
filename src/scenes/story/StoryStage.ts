import Phaser from 'phaser';
import { STORY_STAGE_HEADROOM, STORY_STAGE_SCALE, type ScreenShape } from '../../config';
import type { WindowSeat } from '../../core/alley/eveningShop';
import { FOLK_IDS } from '../../data/alley/cast';
import { SEAT_PIECES, type SeatPiece } from '../../data/alley/windowSeat';
import { RAIN_FRAMES } from '../../data/rain';
import type { Actor, BackdropId, SpeakerId } from '../../data/story';
import { decorationsAt, type Decoration } from '../../data/upgrades';
import type { Rect } from '../../ui/rect';
import { screenShapeOf, screenSizeOf } from '../../ui/screen';
import { SPRITE_KEYS } from '../../ui/sprites';
import { signText } from './signText';
import { DECOR_PLACES, FURNITURE, SPOTS, type Place } from './stageLayout';
import { centeredViewLeft, cutViewLeft, speakerViewLeft, type StageCut } from './stageView';
import { partsBehind, partsInFront, type SeatPart } from './windowSeat';

/** 무대 좌표 0이 놓이는 화면 높이. 세로 화면에서는 배경 그림의 맨 위부터 보인다 */
const STAGE_Y: Readonly<Record<ScreenShape, number>> = {
  wide: 0,
  tall: STORY_STAGE_HEADROOM * STORY_STAGE_SCALE,
};
/** 말하는 사람 쪽으로 무대를 미는 시간. 대사 첫머리를 읽는 동안 끝난다 */
const PAN_MS = 400;
/** 새로 산 것이 내려앉는 높이와 시간 */
const DROP = { height: 10, ms: 450 } as const;
/** 1초에 넘기는 비 그림 수 */
const RAIN_FRAME_RATE = 15;

function spriteOf(actor: Actor): string {
  switch (actor.person) {
    case 'mingu':
      return SPRITE_KEYS.mingu(actor.pose);
    case 'saemi':
      return SPRITE_KEYS.saemi(actor.pose);
    case 'daon':
      return SPRITE_KEYS.daon(actor.pose);
    default:
      return SPRITE_KEYS.alleyPerson(actor.person, actor.pose);
  }
}
/** 골목 사람 그림은 오른쪽을 보고 있다. 이야기에서는 오른쪽에 서서 왼쪽의 가게 안을 바라본다 */
const isFlipped = ({ person }: Actor): boolean => {
  return FOLK_IDS.some((id) => id === person);
};

/** 저녁마다 사서 가게에 놓는 것 */
type ShopThing = SeatPiece | Decoration;

export interface StoryStageOptions {
  /** 지금까지 산 꾸미기 단계. 이야기 속 가게에도 산 만큼 놓인다 */
  readonly decorLevel: number;
  /** 2판의 창가 자리. 2판의 저녁 가게가 나오는 이야기에만 쓰인다 */
  readonly windowSeat?: WindowSeat;
  /** 간판에 적을 이름 */
  readonly shopName: string;
}

/** 이야기 장면의 배경과 사람과 물건 */
export class StoryStage extends Phaser.GameObjects.Container {
  /** 배경과 간판과 창밖의 비. 같은 배경이 이어지면 비가 끊기지 않게 그대로 둔다 */
  private readonly scenery: Phaser.GameObjects.Container;
  /** 배경 앞의 사람과 물건. 장면이 바뀔 때마다 통째로 다시 놓는다 */
  private readonly props: Phaser.GameObjects.Container;
  private shownCut: StageCut | null = null;
  /** 화면에 보이는 폭과 그 왼쪽 끝. 무대 좌표로 적는다 */
  private readonly viewWidth: number;
  private viewLeft = 0;

  constructor(
    scene: Phaser.Scene,
    private options: StoryStageOptions,
  ) {
    super(scene);
    this.scenery = new Phaser.GameObjects.Container(scene);
    this.props = new Phaser.GameObjects.Container(scene);
    this.add([this.scenery, this.props]);
    this.setScale(STORY_STAGE_SCALE);
    this.setY(STAGE_Y[screenShapeOf(scene)]);
    this.viewWidth = screenSizeOf(scene).width / STORY_STAGE_SCALE;
  }

  /** 대사가 바뀔 때마다 부른다. 장면이 그대로면 말하는 사람이 보이게 옆으로 밀기만 한다 */
  show(cut: StageCut, speaker: SpeakerId | null): void {
    const isNewBackdrop = cut.backdrop !== this.shownCut?.backdrop;
    if (isNewBackdrop) this.showBackdrop(cut.backdrop);
    if (cut !== this.shownCut) {
      this.putProps(cut);
      this.viewLeft = cutViewLeft(cut, this.viewWidth);
      this.shownCut = cut;
    }
    this.viewLeft = speakerViewLeft(this.viewLeft, cut, speaker, this.viewWidth);
    this.moveToView(isNewBackdrop ? 0 : PAN_MS);
  }

  /** 가게에 새것을 놓았다. 지금 보이는 장면에도 바로 놓인다 */
  refurnish(options: Pick<StoryStageOptions, 'decorLevel' | 'windowSeat'>): void {
    const before = thingsIn(this.options);
    const placed = thingsIn(options).filter((thing) => !before.includes(thing));
    this.options = { ...this.options, ...options };
    if (this.shownCut) this.putProps(this.shownCut, placed);
  }

  /** 사람 대신 가게의 한 곳을 보여 준다. centerX가 화면 왼쪽 viewWidth만큼의 가운데에 온다 */
  lookAt(centerX: number, viewWidth: number, pace: 'instant' | 'smooth'): void {
    this.viewLeft = centeredViewLeft(centerX, viewWidth);
    this.moveToView(pace === 'instant' ? 0 : PAN_MS);
  }

  /** 무대 위의 네모가 지금 화면 어디에 있는지 */
  screenRectOf({ left, top, width, height }: Rect): Rect {
    return {
      left: (left - this.viewLeft) * STORY_STAGE_SCALE,
      top: this.y + top * STORY_STAGE_SCALE,
      width: width * STORY_STAGE_SCALE,
      height: height * STORY_STAGE_SCALE,
    };
  }

  private moveToView(durationMs: number): void {
    const x = -this.viewLeft * STORY_STAGE_SCALE;
    this.scene.tweens.killTweensOf(this);
    if (durationMs === 0) {
      this.setX(x);
      return;
    }
    if (x === this.x) return;
    this.scene.tweens.add({
      targets: this,
      x,
      duration: durationMs,
      ease: 'Sine.easeInOut',
      onUpdate: () => this.setX(Math.round(this.x)),
    });
  }

  /** placed는 방금 산 것. 위에서 내려놓는 것처럼 보인다 */
  private putProps(cut: StageCut, placed: readonly ShopThing[] = []): void {
    const { backdrop, actors, cake } = cut;
    const { table, cakePlace, isDecorated, hasWindowSeat } = FURNITURE[backdrop];
    const windowSeat = hasWindowSeat ? this.windowSeatIn(cut) : undefined;
    const people = actors.map((actor) => ({ actor, spot: SPOTS[actor.spot] }));
    const putPerson = ({ actor, spot }: (typeof people)[number]) =>
      this.put(spriteOf(actor), spot).setFlipX(isFlipped(actor));
    const seated = people.filter(({ spot }) => spot.isBehindTable);
    const standing = people.filter(({ spot }) => !spot.isBehindTable);

    this.props.removeAll(true);

    // 뒤에 있는 것부터 놓는다
    if (isDecorated) {
      for (const decoration of decorationsAt(this.options.decorLevel)) {
        const image = this.put(SPRITE_KEYS.decoration(decoration), DECOR_PLACES[decoration]);
        if (placed.includes(decoration)) this.dropIn(image);
      }
    }
    if (windowSeat) this.putSeat(partsBehind(windowSeat), placed);
    seated.forEach(putPerson);
    if (table) this.put(SPRITE_KEYS.stageTable, table);
    if (windowSeat) this.putSeat(partsInFront(windowSeat), placed);
    if (cake && cakePlace) this.put(SPRITE_KEYS.lemonCake(cake), cakePlace);
    standing.forEach(putPerson);
  }

  private windowSeatIn({ hasCard = false }: StageCut): WindowSeat | undefined {
    const { windowSeat } = this.options;
    return windowSeat && { ...windowSeat, isReserved: windowSeat.isReserved || hasCard };
  }

  private putSeat(parts: readonly SeatPart[], placed: readonly ShopThing[]): void {
    for (const part of parts) {
      const image = this.put(SPRITE_KEYS.seatPart(part.id), part);
      if (part.piece && placed.includes(part.piece)) this.dropIn(image);
    }
  }

  private dropIn(image: Phaser.GameObjects.Image): void {
    const { y } = image;
    this.scene.tweens.add({
      targets: image.setY(y - DROP.height),
      y,
      duration: DROP.ms,
      ease: 'Bounce.easeOut',
      onUpdate: () => image.setY(Math.round(image.y)),
    });
  }

  private showBackdrop(backdrop: BackdropId): void {
    const key = SPRITE_KEYS.stageBackdrop(backdrop);
    this.scenery.removeAll(true);
    this.scenery.add(
      new Phaser.GameObjects.Image(this.scene, 0, -STORY_STAGE_HEADROOM, key).setOrigin(0),
    );
    if (FURNITURE[backdrop].hasSign) {
      this.scenery.add(signText(this.scene, this.options.shopName));
    }
    if (backdrop === 'rainy-night') this.addRain();
  }

  /** 배경 창밖에 내리는 비. 창 앞에 있는 것에 가리게 배경 바로 위에 얹는다 */
  private addRain(): void {
    const frames = RAIN_FRAMES.map((frame) => ({ key: SPRITE_KEYS.stageRain(frame) }));
    const firstKey = SPRITE_KEYS.stageRain(1);
    const rain = new Phaser.GameObjects.Sprite(this.scene, 0, -STORY_STAGE_HEADROOM, firstKey);
    this.scenery.add(rain.setOrigin(0));
    rain.anims.create({ key: 'fall', frames, frameRate: RAIN_FRAME_RATE, repeat: -1 });
    rain.play('fall');
  }

  private put(key: string, { centerX, bottom }: Place): Phaser.GameObjects.Image {
    const image = new Phaser.GameObjects.Image(this.scene, centerX, bottom, key).setOrigin(0.5, 1);
    this.props.add(image);
    return image;
  }
}

function thingsIn({
  decorLevel,
  windowSeat,
}: Pick<StoryStageOptions, 'decorLevel' | 'windowSeat'>): readonly ShopThing[] {
  return [...decorationsAt(decorLevel), ...SEAT_PIECES.slice(0, windowSeat?.level ?? 0)];
}
