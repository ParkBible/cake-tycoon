import Phaser from 'phaser';
import { STORY_STAGE_HEADROOM, STORY_STAGE_SCALE } from '../../config';
import { errandsLeft } from '../../core/alley/journey';
import { isMorningOver, type Activity, type Spot, type Stroll } from '../../core/alley/stroll';
import type { FightGame } from '../../core/alley/fightGame';
import type { CastId } from '../../core/alley/streetCast';
import {
  GANG_IDS,
  type AlleyPersonId,
  type FighterPose,
  type FoePose,
  type GangId,
  type RepairState,
} from '../../data/alley/cast';
import { ERRANDS, ERRANDS_PER_MORNING, type ErrandId } from '../../data/alley/errands';
import { ALLEY_PLACES, ALLEY_WIDTH, PASSERSBY } from '../../data/alley/street';
import { PixelText } from '../../ui/PixelText';
import { isBlinkOn } from '../../ui/blink';
import { rectCenterX } from '../../ui/rect';
import { screenSizeOf } from '../../ui/screen';
import { SPRITE_KEYS } from '../../ui/sprites';
import { centeredTextY } from '../../ui/textLayout';
import { TEXT_COLORS, paletteColor, TEXT_OUTLINE_PX } from '../../ui/theme';
import { SIGN_BOARD } from '../story/stageLayout';
import { WalkerImage, toScreenPixel, type WalkerLook } from './WalkerImage';
import {
  BOXES,
  DOG_AREA,
  DOOR_AREA,
  FEET_Y,
  FLOWER_POT,
  KITTEN,
  PASSERBY_FEET_Y,
  PERSON_AREA,
  PUDDLE_BOTTOM,
  TEA_SIGN,
  THING_AREAS,
  TRUCK,
  TRUCK_STUCK,
  type AlleyLayout,
  type TapArea,
} from './layout';

/** 아침이 덜 밝았을 때 골목에 깔리는 푸른 빛. 한 가지 도울 때마다 옅어진다 */
const DAWN = { color: paletteColor('N'), alphaPerErrand: 0.06, fadeMs: 900 } as const;
/** 걷다가 말을 걸 때 화면이 옆으로 비키는 속도. 이 시간마다 남은 거리의 3분의 2쯤 간다 */
const ANCHOR_EASE_MS = 160;
/** 놀라 돌아선 행인이 앞줄과 뒷줄을 바꾸는 속도 */
const LANE_EASE_MS = 120;
/** "!"가 위아래로 까딱이는 것 */
const MARK_BOB = { intervalMs: 420, distance: 2 } as const;
const BARK_INTERVAL_MS = 220;
/** 힘을 쓸 때 몸이 들썩이는 폭 */
const HEAVE_PX = 1.5;
/** 짐은 가슴 앞에 안는다. 할머니는 키가 작아서 낮게 든다. rise는 발끝에서 잰 높이 */
const BUNDLE = { dx: 8, rise: { mingu: 10, cast: 2 } } as const;
/** 놀란 행인의 머리 옆에 튀는 땀방울. rise는 발끝에서 잰 높이 */
const SWEAT = { dx: 12, rise: 34 } as const;
const HAND = { dx: 4, top: 44 } as const;
/** 화면 끝에서 이만큼은 안쪽에 있어야 한 사람이 다 보인다 */
const PERSON_HALF_WIDTH = 18;
/** 싸울 때 때리거나 딱밤을 놓으려고 내딛는 거리와, 덤비기 전에 뒤로 빼는 거리 */
const LUNGE = { foe: 9, mingu: 7, windup: 5 } as const;
/** 숙이면 안고 있는 짐도 같이 내려간다 */
const DUCK_DROP = 9;
/** 덤비려는 사람 머리 위에 뜨는 "!" */
const FOE_MARK_BOTTOM = 62;
/** 부딪히거나 스칠 때 떠올랐다 사라지는 말 */
const POP = { top: 44, rise: 10, durationMs: 620 } as const;

const personLook = (id: AlleyPersonId): WalkerLook => ({
  stand: SPRITE_KEYS.alleyPerson(id, 'stand'),
  walk: (frame) => SPRITE_KEYS.alleyPerson(id, `walk-${frame}`),
});
const BORI_LOOK: WalkerLook = {
  stand: SPRITE_KEYS.bori('sit'),
  walk: (frame) => SPRITE_KEYS.bori(frame === 2 ? 'walk-2' : 'walk-1'),
};
const FIGHTER_LOOKS = {
  ready: 'guard',
  windup: 'guard',
  strike: 'guard',
  recover: 'guard',
  opening: 'guard',
  over: 'guard',
  flick: 'flick',
  hurt: 'hurt',
  down: 'down',
  rescue: 'down',
} as const satisfies Readonly<Record<FightGame['phase']['kind'], FighterPose>>;
const fighterPose = ({ dodge, phase }: FightGame): FighterPose =>
  dodge ?? FIGHTER_LOOKS[phase.kind];
/** 덤비지 않을 때는 그냥 서 있어서 null */
function foePose({ phase }: FightGame): FoePose | null {
  switch (phase.kind) {
    case 'windup':
      return `wind-${phase.height}`;
    case 'strike':
      return `strike-${phase.height}`;
    case 'opening':
    case 'rescue':
      return 'dizzy';
    case 'flick':
    case 'over':
      return 'ouch';
    default:
      return null;
  }
}
/** 이야기하느라 큰 그림이 떠 있거나 곧 뜰 때 */
function isTalking(activity: Activity): boolean {
  if (activity.kind === 'walk') return activity.lines.length > 0;
  return ['talk', 'choose', 'gather'].includes(activity.kind);
}
const lookOf = (id: CastId): WalkerLook => (id === 'bori' ? BORI_LOOK : personLook(id));
/** 싸움에 지고 이마를 감싼 채 달아난다 */
const fleeingLook = (id: GangId): WalkerLook => ({
  stand: SPRITE_KEYS.fleeing(id, 2),
  walk: (frame) => SPRITE_KEYS.fleeing(id, frame),
});
const isGang = (id: CastId): id is GangId => GANG_IDS.some((gang) => gang === id);
/** 이번 프레임에 남은 거리의 얼마만큼 갈지 */
const eased = (deltaMs: number, easeMs: number): number => 1 - Math.exp(-deltaMs / easeMs);

/** 골목 그림 전부. Stroll이 정한 대로 그리고, 누른 자리에 무엇이 있는지 알려 준다 */
export class StreetView {
  private readonly street: Phaser.GameObjects.Container;
  private readonly dawn: Phaser.GameObjects.Rectangle;
  private readonly mingu: WalkerImage;
  private readonly passersby: readonly {
    readonly image: WalkerImage;
    readonly sweat: Phaser.GameObjects.Image;
  }[];
  private readonly passerbyLayer: Phaser.GameObjects.Container;
  private readonly cast = new Map<CastId, WalkerImage>();
  private readonly castLayer: Phaser.GameObjects.Container;
  private readonly marks: Phaser.GameObjects.Container;
  private readonly truck: Phaser.GameObjects.Image;
  private readonly teaSign: Phaser.GameObjects.Image;
  private readonly pot: Phaser.GameObjects.Image;
  private readonly kitten: Phaser.GameObjects.Image;
  private readonly boxes: readonly Phaser.GameObjects.Image[];
  private readonly bundle: Phaser.GameObjects.Image;
  private readonly hand: Phaser.GameObjects.Image;
  private readonly foeMark: Phaser.GameObjects.Image;
  /** 화면에 보이는 폭. 골목 좌표 */
  private readonly viewWidth: number;
  private anchorX: number;
  /** 누를 때마다 방향을 바꿔 들썩인다. 가만히 있으면 0 */
  private heave = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly layout: AlleyLayout,
    private readonly stroll: Stroll,
    shopName: string,
  ) {
    const { width, height } = screenSizeOf(scene);
    this.viewWidth = width / STORY_STAGE_SCALE;
    this.anchorX = this.wantedAnchorX();
    this.street = scene.add
      .container(0, layout.streetTop)
      .setScale(STORY_STAGE_SCALE)
      .add(
        new Phaser.GameObjects.Image(
          scene,
          0,
          -STORY_STAGE_HEADROOM,
          SPRITE_KEYS.alleyBackdrop,
        ).setOrigin(0),
      );
    // 뒤에 있는 것부터 놓는다
    this.addShopName(shopName);
    this.teaSign = this.put(SPRITE_KEYS.teaSign('broken'), TEA_SIGN.x, TEA_SIGN.bottom);
    this.passerbyLayer = this.putLayer();
    this.passersby = PASSERSBY.map(({ look, heading }) => {
      const image = new WalkerImage(scene, personLook(look), PASSERBY_FEET_Y[heading]);
      this.passerbyLayer.add(image);
      return { image, sweat: this.put(SPRITE_KEYS.alleyMark('scared'), 0, 0) };
    });
    this.put(SPRITE_KEYS.alleyFront, 0, -STORY_STAGE_HEADROOM).setOrigin(0);
    this.pot = this.put(SPRITE_KEYS.flowerPot('broken'), FLOWER_POT.x, FLOWER_POT.bottom);
    this.kitten = this.put(SPRITE_KEYS.kitten, KITTEN.onLamp.x, KITTEN.onLamp.bottom);
    this.truck = this.put(SPRITE_KEYS.truck, TRUCK.x, TRUCK.bottom);
    for (const x of stroll.puddles) this.put(SPRITE_KEYS.puddle, x, PUDDLE_BOTTOM);
    this.boxes = BOXES.map(({ x, bottom }) => this.put(SPRITE_KEYS.watermelonBox, x, bottom));
    this.castLayer = this.putLayer();
    this.mingu = new WalkerImage(scene, personLook('mingu'), FEET_Y.mingu);
    this.street.add(this.mingu);
    this.bundle = this.put(SPRITE_KEYS.bundle, 0, 0);
    this.marks = this.putLayer();
    this.foeMark = this.put(SPRITE_KEYS.alleyMark('main'), 0, FOE_MARK_BOTTOM).setVisible(false);
    this.hand = this.put(SPRITE_KEYS.hand, ALLEY_PLACES.shop + HAND.dx, HAND.top).setOrigin(0);

    this.dawn = scene.add.rectangle(0, 0, width, height, DAWN.color).setOrigin(0);
    this.dawn.setAlpha(this.dawnAlpha());
    this.render(0);
  }

  /** 도운 일이 늘었으면 그만큼 날이 밝는다 */
  brighten(): void {
    this.scene.tweens.add({ targets: this.dawn, alpha: this.dawnAlpha(), duration: DAWN.fadeMs });
  }

  /** 힘껏 민다 */
  heaveOnce(): void {
    this.heave = this.heave > 0 ? -HEAVE_PX : HEAVE_PX;
  }

  /** 싸우는 두 사람 가운데 한 명의 머리 위로 짧은 말이 떠올랐다 사라진다 */
  popWord(who: 'mingu' | GangId, text: string): void {
    const { mingu, castNow } = this.stroll;
    const x = who === 'mingu' ? mingu.x : castNow.get(who)?.x;
    if (x === undefined) return;
    const word = new PixelText(this.scene, {
      x: toScreenPixel(x),
      y: POP.top,
      text,
      color: TEXT_COLORS.accent,
      align: 'center',
    }).setStroke(TEXT_COLORS.outline, TEXT_OUTLINE_PX);
    this.street.add(word);
    this.scene.tweens.add({
      targets: word,
      y: POP.top - POP.rise,
      duration: POP.durationMs,
      onUpdate: () => word.setY(toScreenPixel(word.y)),
      onComplete: () => word.destroy(),
    });
  }

  /** 화면에서 누른 자리에 있는 것. 없으면 그 자리의 골목 좌표를 돌려준다 */
  tapAt(screenX: number, screenY: number): Spot | number {
    const x = (screenX - this.street.x) / STORY_STAGE_SCALE;
    const y = (screenY - this.street.y) / STORY_STAGE_SCALE;
    const tapped = this.stroll.spots
      .map((spot) => ({ spot, area: this.areaOf(spot), distance: Math.abs(spot.x - x) }))
      .filter(({ area, distance }) => {
        return distance <= area.halfWidth && y >= area.top && y <= area.bottom;
      })
      .sort((a, b) => a.distance - b.distance);
    return tapped[0]?.spot ?? x;
  }

  render(deltaMs: number): void {
    const { stroll } = this;
    const { activity, mingu } = stroll;
    const height = activity.kind === 'run' ? activity.game.height : 0;
    const isRunning = activity.kind === 'run';
    this.mingu.show(
      {
        x: mingu.x + (activity.kind === 'push' ? this.heave : 0),
        heading: mingu.heading,
        isWalking: mingu.isWalking || isRunning,
      },
      height,
    );
    this.renderCast();
    this.renderFight();
    this.renderPassersby(deltaMs);
    this.renderThings();
    this.renderBundle();
    this.renderMarks();
    this.moveCamera(deltaMs);
  }

  private renderCast(): void {
    const { castNow } = this.stroll;
    for (const [id, image] of this.cast) {
      if (castNow.has(id)) continue;
      image.destroy();
      this.cast.delete(id);
    }
    for (const [id, walker] of castNow) {
      const image = this.cast.get(id) ?? this.addToCast(id);
      if (isGang(id) && this.stroll.isLeaving(id)) image.look = fleeingLook(id);
      image.show(walker);
      if (id !== 'bori' || walker.isWalking) continue;
      const isOpen = isBlinkOn(this.scene.time.now, BARK_INTERVAL_MS);
      if (this.stroll.isBoriBarking && isOpen) image.setTexture(SPRITE_KEYS.bori('bark'));
    }
  }

  /** 싸우는 두 사람은 걷는 그림 대신 싸우는 자세로 바꿔 그린다 */
  private renderFight(): void {
    const { activity, castNow, mingu } = this.stroll;
    this.foeMark.setVisible(false);
    if (activity.kind !== 'fight') return;
    const { foe, game } = activity;
    const { phase, phaseProgress } = game;
    const surge = Math.sin(Math.PI * phaseProgress);
    const lunge = phase.kind === 'flick' ? LUNGE.mingu * surge : 0;
    this.mingu.show({ x: mingu.x + lunge * mingu.heading, heading: mingu.heading }, game.height);
    this.mingu.setTexture(SPRITE_KEYS.minguFight(fighterPose(game)));

    const walker = castNow.get(foe);
    const image = this.cast.get(foe);
    if (!walker || !image) return;
    const step = phase.kind === 'strike' ? LUNGE.foe * phaseProgress : 0;
    const pull = phase.kind === 'windup' ? LUNGE.windup * phaseProgress : 0;
    const pose = foePose(game);
    image.show({ x: walker.x + (step - pull) * walker.heading, heading: walker.heading });
    if (pose) image.setTexture(SPRITE_KEYS.foe(foe, pose));
    this.foeMark.setVisible(phase.kind === 'windup').setX(toScreenPixel(walker.x));
  }

  private renderPassersby(deltaMs: number): void {
    this.stroll.passersby.forEach((person, index) => {
      const { image, sweat } = this.passersby[index] ?? {};
      if (!image || !sweat) return;
      image.feetY += (PASSERBY_FEET_Y[person.heading] - image.feetY) * eased(deltaMs, LANE_EASE_MS);
      image.show(person);
      sweat
        .setVisible(person.isScared)
        .setPosition(toScreenPixel(person.x + SWEAT.dx), image.y - SWEAT.rise);
    });
    // 돌아서서 줄을 바꾼 사람도 앞에 있으면 앞에 보인다
    this.passerbyLayer.sort('y');
  }

  /** 동네 일을 하면 모습이 바뀌는 것들 */
  private renderThings(): void {
    const { activity, journey } = this.stroll;
    const { day, doneErrands } = journey;
    const isDone = (id: ErrandId) => doneErrands.includes(id);
    const progressOf = (id: 'boxes' | 'truck'): number => {
      if (activity.kind === 'push' && activity.id === id) return activity.game.progress;
      return isDone(id) ? 1 : 0;
    };
    const stateOf = (id: ErrandId): RepairState => (isDone(id) ? 'fixed' : 'broken');

    this.teaSign.setTexture(SPRITE_KEYS.teaSign(stateOf('sign')));
    this.pot
      .setTexture(SPRITE_KEYS.flowerPot(stateOf('pot')))
      .setVisible(day >= ERRANDS.pot.fromDay);
    const { x, bottom } = isDone('kitten') ? KITTEN.onGround : KITTEN.onLamp;
    this.kitten.setPosition(x, bottom);
    const unloaded = progressOf('boxes') * this.boxes.length;
    this.boxes.forEach((box, index) => box.setVisible(unloaded > index + 0.5));
    const stuck = day >= ERRANDS.truck.fromDay ? 1 - progressOf('truck') : 0;
    this.truck.setPosition(
      toScreenPixel(TRUCK.x + TRUCK_STUCK.dx * stuck),
      toScreenPixel(TRUCK.bottom + TRUCK_STUCK.dy * stuck),
    );
  }

  private renderBundle(): void {
    const { activity, bundleHolder, mingu, castNow } = this.stroll;
    this.bundle.setVisible(bundleHolder !== null);
    if (bundleHolder === null) return;
    const size = bundleHolder === 'mingu' ? 'mingu' : 'cast';
    const holder = bundleHolder === 'mingu' ? mingu : castNow.get(bundleHolder);
    if (!holder) return;
    const fight = activity.kind === 'fight' ? activity.game : null;
    const lift = (fight?.height ?? 0) - (fight?.dodge === 'duck' ? DUCK_DROP : 0);
    this.bundle.setPosition(
      toScreenPixel(holder.x + BUNDLE.dx * holder.heading),
      toScreenPixel(FEET_Y[size] - BUNDLE.rise[size] - lift),
    );
  }

  /** 걸어 다닐 때만 표시를 띄운다. 이야기하는 동안에는 얼굴에 눈이 가야 한다 */
  private renderMarks(): void {
    const { activity, spots, journey } = this.stroll;
    const isFree = activity.kind === 'free';
    const marked = isFree ? spots.filter(({ mark }) => mark !== null) : [];
    while (this.marks.length < marked.length) {
      this.marks.add(
        new Phaser.GameObjects.Image(this.scene, 0, 0, SPRITE_KEYS.alleyMark('main')).setOrigin(
          0.5,
          1,
        ),
      );
    }
    const lift = isBlinkOn(this.scene.time.now, MARK_BOB.intervalMs) ? MARK_BOB.distance : 0;
    this.marks.getAll<Phaser.GameObjects.Image>().forEach((image, index) => {
      const spot = marked[index];
      image.setVisible(spot !== undefined);
      if (!spot?.mark) return;
      image
        .setTexture(SPRITE_KEYS.alleyMark(spot.mark))
        .setPosition(toScreenPixel(spot.x), this.areaOf(spot).markBottom - lift);
    });
    this.hand.setVisible(isFree && isMorningOver(journey)).setY(HAND.top - lift);
  }

  private moveCamera(deltaMs: number): void {
    this.anchorX += (this.wantedAnchorX() - this.anchorX) * eased(deltaMs, ANCHOR_EASE_MS);
    const viewLeft = Phaser.Math.Clamp(
      toScreenPixel(this.stroll.mingu.x) - toScreenPixel(this.anchorX),
      0,
      ALLEY_WIDTH - this.viewWidth,
    );
    this.street.setX(-viewLeft * STORY_STAGE_SCALE);
  }

  /** 이야기할 때는 함께 있는 사람이 모두 보이게, 싸울 때는 두 사람이 가운데에 오게 비킨다 */
  private wantedAnchorX(): number {
    const { activity, castNow, mingu, sceneXs } = this.stroll;
    const { anchorX, standingWidth } = this.layout;
    if (activity.kind === 'fight') {
      const foeX = castNow.get(activity.foe)?.x ?? mingu.x;
      return this.viewWidth / 2 - (foeX - mingu.x) / 2;
    }
    if (!isTalking(activity)) return anchorX.walk;
    const rightmost = this.viewWidth - PERSON_HALF_WIDTH - (Math.max(...sceneXs) - mingu.x);
    const leftmost = standingWidth + PERSON_HALF_WIDTH + (mingu.x - Math.min(...sceneXs));
    return Math.max(leftmost, Math.min(anchorX.talk, rightmost));
  }

  private areaOf({ target }: Spot): TapArea {
    if (target.kind === 'door') return DOOR_AREA;
    if (target.kind === 'errand') {
      const thing = THING_AREAS[target.id];
      if (thing) return thing;
      return ERRANDS[target.id].from === 'bori' ? DOG_AREA : PERSON_AREA;
    }
    return target.kind === 'chat' && target.id === 'bori' ? DOG_AREA : PERSON_AREA;
  }

  private dawnAlpha(): number {
    return Math.min(errandsLeft(this.stroll.journey), ERRANDS_PER_MORNING) * DAWN.alphaPerErrand;
  }

  private addShopName(shopName: string): void {
    this.street.add(
      new PixelText(this.scene, {
        x: rectCenterX(SIGN_BOARD),
        y: centeredTextY(SIGN_BOARD.top, SIGN_BOARD.height),
        text: shopName,
        color: TEXT_COLORS.accent,
        align: 'center',
      }),
    );
  }

  private addToCast(id: CastId): WalkerImage {
    const image = new WalkerImage(this.scene, lookOf(id), FEET_Y.cast);
    this.castLayer.add(image);
    this.cast.set(id, image);
    return image;
  }

  private put(key: string, x: number, bottom: number): Phaser.GameObjects.Image {
    const image = new Phaser.GameObjects.Image(this.scene, x, bottom, key).setOrigin(0.5, 1);
    this.street.add(image);
    return image;
  }

  /** 그 안에서 앞뒤가 바뀌거나 수가 달라지는 것들을 담는 겹 */
  private putLayer(): Phaser.GameObjects.Container {
    const layer = new Phaser.GameObjects.Container(this.scene);
    this.street.add(layer);
    return layer;
  }
}
