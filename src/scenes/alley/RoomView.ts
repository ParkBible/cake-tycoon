import Phaser from 'phaser';
import { SCREEN_SIZES, STORY_STAGE_HEADROOM, STORY_STAGE_SCALE } from '../../config';
import type { Spot } from '../../core/alley/spots';
import type { Stroll } from '../../core/alley/stroll';
import { ROOMS, ROOM_GUEST_IDS, type RoomGuestId, type RoomId } from '../../data/alley/rooms';
import { screenSizeOf } from '../../ui/screen';
import { SPRITE_KEYS } from '../../ui/sprites';
import { SpotMarks } from './SpotMarks';
import { WalkerImage, personLook, toScreenPixel } from './WalkerImage';
import {
  FEET_Y,
  ROOM_DOOR_AREA,
  ROOM_GUEST_AREA,
  ROOM_GUEST_BOTTOMS,
  type AlleyLayout,
} from './layout';
import { spotAt } from './tapArea';

const ROOM_WIDTH = SCREEN_SIZES.wide.width / STORY_STAGE_SCALE;

/** 할아버지는 계산대 너머에 서 있고, 단골 둘은 찻상에 앉아 허리 위만 보인다 */
const GUEST_LOOKS: Readonly<Record<RoomGuestId, string>> = {
  'tea-grandpa': SPRITE_KEYS.alleyPerson('tea-grandpa', 'stand'),
  auntie: SPRITE_KEYS.customer('bun', 'calm'),
  youth: SPRITE_KEYS.customer('messy', 'calm'),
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
    for (const guest of ROOM_GUEST_IDS) this.putGuest(guest, ROOMS[id].guests[guest].x);
    this.putStage(SPRITE_KEYS.roomFront(id));
    this.mingu = new WalkerImage(scene, personLook('mingu'), FEET_Y.mingu);
    this.marks = new SpotMarks(scene, areaOf);
    this.room.add([this.mingu, this.marks]);
  }

  setVisible(isVisible: boolean): void {
    this.room.setVisible(isVisible);
  }

  /** 화면에서 누른 자리에 있는 것. 없으면 그 자리의 방 안 좌표를 돌려준다 */
  tapAt(screenX: number, screenY: number): Spot | number {
    const x = (screenX - this.room.x) / STORY_STAGE_SCALE;
    const y = (screenY - this.room.y) / STORY_STAGE_SCALE;
    return spotAt(this.stroll.spots, areaOf, { x, y }) ?? x;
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

  private putGuest(id: RoomGuestId, x: number): void {
    const image = new Phaser.GameObjects.Image(
      this.scene,
      x,
      ROOM_GUEST_BOTTOMS[id],
      GUEST_LOOKS[id],
    );
    // 서 있는 그림은 오른쪽을 본다. 계산대 앞에 온 민구를 보게 돌려세운다
    this.room.add(image.setOrigin(0.5, 1).setFlipX(id === 'tea-grandpa'));
  }
}

const areaOf = ({ target }: Spot) => (target.kind === 'exit' ? ROOM_DOOR_AREA : ROOM_GUEST_AREA);
