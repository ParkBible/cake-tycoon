import Phaser from 'phaser';
import { SCREEN_SIZES, STORY_STAGE_HEADROOM, STORY_STAGE_SCALE } from '../../config';
import { windowSeatOf } from '../../core/alley/eveningShop';
import type { Journey } from '../../core/alley/journey';
import { guestsIn, type Spot } from '../../core/alley/spots';
import type { Stroll } from '../../core/alley/stroll';
import type { RoomGuestId, RoomId } from '../../data/alley/rooms';
import { SHOP_GUEST_LOOKS } from '../../data/alley/shopGuests';
import { decorationsAt } from '../../data/upgrades';
import { screenSizeOf } from '../../ui/screen';
import { SPRITE_KEYS } from '../../ui/sprites';
import { DECOR_PLACES, type Place } from '../story/stageLayout';
import { partsBehind, partsInFront } from '../story/windowSeat';
import { SpotMarks } from './SpotMarks';
import { WalkerImage, personLook, toScreenPixel } from './WalkerImage';
import {
  FEET_Y,
  ROOM_DOOR_AREA,
  ROOM_GUEST_AREA,
  ROOM_GUEST_BOTTOMS,
  SHOP_SIGN_AREA,
  type AlleyLayout,
} from './layout';
import { tapIn, type TapArea } from './tapArea';

const ROOM_WIDTH = SCREEN_SIZES.wide.width / STORY_STAGE_SCALE;

/** 새미와 할아버지는 조리대와 계산대 너머에 서 있고, 단골 둘은 찻상에 앉아 허리 위만 보인다 */
const GUEST_LOOKS: Readonly<Record<RoomGuestId, string>> = {
  saemi: SPRITE_KEYS.alleyPerson('saemi', 'stand'),
  'tea-grandpa': SPRITE_KEYS.alleyPerson('tea-grandpa', 'stand'),
  auntie: SPRITE_KEYS.customer(SHOP_GUEST_LOOKS.auntie, 'calm'),
  youth: SPRITE_KEYS.customer(SHOP_GUEST_LOOKS.youth, 'calm'),
};

/** 건물 안의 그림 전부. 들어가 있는 동안 골목 대신 보인다 */
export class RoomView {
  private readonly room: Phaser.GameObjects.Container;
  private readonly mingu: WalkerImage;
  private readonly marks: SpotMarks;
  /** 화면에 보이는 폭. 방 안의 좌표 */
  private readonly viewWidth: number;

  constructor(
    private readonly scene: Phaser.Scene,
    { streetTop }: AlleyLayout,
    private readonly stroll: Stroll,
    id: RoomId,
  ) {
    this.viewWidth = screenSizeOf(scene).width / STORY_STAGE_SCALE;
    this.room = scene.add.container(0, streetTop).setScale(STORY_STAGE_SCALE);
    this.putStage(SPRITE_KEYS.roomBackdrop(id));
    if (id === 'shop') this.putShopThings(stroll.journey);
    for (const guest of guestsIn(id)) this.putGuest(guest.id, guest.x);
    this.putStage(SPRITE_KEYS.roomFurniture(id));
    this.mingu = new WalkerImage(scene, personLook('mingu'), FEET_Y.mingu);
    this.marks = new SpotMarks(scene, areaOf);
    this.room.add([this.mingu, this.marks]);
  }

  setVisible(isVisible: boolean): void {
    this.room.setVisible(isVisible);
  }

  /** 화면에서 누른 자리에 있는 것. 없으면 그 자리의 방 안 좌표를 돌려준다 */
  tapAt(screenX: number, screenY: number): Spot | number {
    return tapIn(this.room, { x: screenX, y: screenY }, { spots: this.stroll.spots, areaOf });
  }

  render(): void {
    const { activity, mingu, spots } = this.stroll;
    this.mingu.show(mingu);
    this.marks.render(activity.kind === 'free' ? spots : []);
    // 가로 화면에는 방이 한눈에 들어오고, 세로 화면은 민구를 따라 옆으로 움직인다
    const left = toScreenPixel(mingu.x) - this.viewWidth / 2;
    const viewLeft = Phaser.Math.Clamp(left, 0, ROOM_WIDTH - this.viewWidth);
    this.room.setX(-viewLeft * STORY_STAGE_SCALE);
  }

  private putStage(key: string): void {
    this.room.add(
      new Phaser.GameObjects.Image(this.scene, 0, -STORY_STAGE_HEADROOM, key).setOrigin(0),
    );
  }

  /** 저녁마다 산 꾸미기 물건과 창가 자리. 자리는 저녁 이야기와 같다 */
  private putShopThings(journey: Journey): void {
    for (const decoration of decorationsAt(journey.upgrades.decor)) {
      this.put(SPRITE_KEYS.decoration(decoration), DECOR_PLACES[decoration]);
    }
    const seat = windowSeatOf(journey);
    for (const part of [...partsBehind(seat), ...partsInFront(seat)]) {
      this.put(SPRITE_KEYS.seatPart(part.id), part);
    }
  }

  private putGuest(id: RoomGuestId, centerX: number): void {
    const image = this.put(GUEST_LOOKS[id], { centerX, bottom: ROOM_GUEST_BOTTOMS[id] });
    // 서 있는 그림은 오른쪽을 본다. 할아버지는 왼쪽에서 온 민구를 보게 돌려세운다
    image.setFlipX(id === 'tea-grandpa');
  }

  private put(key: string, { centerX, bottom }: Place): Phaser.GameObjects.Image {
    const image = new Phaser.GameObjects.Image(this.scene, centerX, bottom, key).setOrigin(0.5, 1);
    this.room.add(image);
    return image;
  }
}

function areaOf({ target }: Spot): TapArea {
  switch (target.kind) {
    case 'exit':
      return ROOM_DOOR_AREA;
    case 'open':
      return SHOP_SIGN_AREA;
    default:
      return ROOM_GUEST_AREA;
  }
}
