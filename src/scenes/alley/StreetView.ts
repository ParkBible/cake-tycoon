import Phaser from 'phaser';
import { STORY_STAGE_HEADROOM, STORY_STAGE_SCALE } from '../../config';
import { errandsLeft } from '../../core/alley/journey';
import type { Spot } from '../../core/alley/spots';
import { isMorningOver, type Activity, type Stroll } from '../../core/alley/stroll';
import type { FightGame } from '../../core/alley/fightGame';
import type { CastId } from '../../core/alley/streetCast';
import {
  GANG_IDS,
  type BoriPose,
  type FighterPose,
  type FoePose,
  type GangId,
  type RepairState,
} from '../../data/alley/cast';
import { ERRANDS, ERRANDS_PER_MORNING, type ErrandId } from '../../data/alley/errands';
import type { FriendId } from '../../data/alley/neighbors';
import { ALLEY_PLACES, ALLEY_WIDTH, PASSERSBY } from '../../data/alley/street';
import { PixelText } from '../../ui/PixelText';
import { isBlinkOn } from '../../ui/blink';
import type { Rect } from '../../ui/rect';
import { screenSizeOf } from '../../ui/screen';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS, paletteColor, TEXT_OUTLINE_PX } from '../../ui/theme';
import { signText } from '../story/signText';
import { HeartPop } from './HeartPop';
import { SpotMarks } from './SpotMarks';
import { StreetBubble } from './StreetBubble';
import { WalkerImage, personLook, toScreenPixel, type WalkerLook } from './WalkerImage';
import {
  BOXES,
  DOG_AREA,
  DOOR_AREA,
  FEET_Y,
  FLOWER_POT,
  KITTEN,
  MARK_SIZE,
  PASSERBY_FEET_Y,
  PERSON_AREA,
  PUDDLE_BOTTOM,
  ROOM_ENTRANCE_AREA,
  STREET_BUBBLE,
  TEA_SIGN,
  THING_AREAS,
  TRUCK,
  TRUCK_STUCK,
  type AlleyLayout,
} from './layout';
import { tapIn, type TapArea } from './tapArea';

/** 아침이 덜 밝았을 때 골목에 깔리는 푸른 빛. 한 가지 도울 때마다 옅어진다 */
const DAWN = { color: paletteColor('N'), alphaPerErrand: 0.06, fadeMs: 900 } as const;
/** 걷다가 말을 걸 때 화면이 옆으로 비키는 속도. 이 시간마다 남은 거리의 3분의 2쯤 간다 */
const ANCHOR_EASE_MS = 160;
/** 놀라 돌아선 행인이 앞줄과 뒷줄을 바꾸는 속도 */
const LANE_EASE_MS = 120;
const BARK_INTERVAL_MS = 220;
const WAG_INTERVAL_MS = 130;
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
/** 머리 위의 표시 자리에 대신 뜨는 하트. 이웃이 화면 밖에 있으면 가장자리에 걸쳐 보인다 */
const HEARTS = { bottom: 60, edgeGap: 24 } as const;
/** 부딪히거나 스칠 때 떠올랐다 사라지는 말 */
const POP = { top: 44, rise: 10, durationMs: 620 } as const;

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
  private readonly marks: SpotMarks;
  private readonly truck: Phaser.GameObjects.Image;
  private readonly teaSign: Phaser.GameObjects.Image;
  private readonly pot: Phaser.GameObjects.Image;
  private readonly kitten: Phaser.GameObjects.Image;
  private readonly boxes: readonly Phaser.GameObjects.Image[];
  private readonly bundle: Phaser.GameObjects.Image;
  private readonly hand: Phaser.GameObjects.Image;
  private readonly foeMark: Phaser.GameObjects.Image;
  private readonly bubble: StreetBubble;
  /** 방금 찬 이웃의 하트와 그 하트가 머리 위에 뜬 사람. 없으면 null */
  private heartPop: { readonly over: FriendId | 'mingu'; readonly view: HeartPop } | null = null;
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
    this.street.add(signText(scene, shopName));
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
    this.marks = new SpotMarks(scene, areaOf);
    this.street.add(this.marks);
    this.foeMark = this.put(SPRITE_KEYS.alleyMark('main'), 0, FOE_MARK_BOTTOM).setVisible(false);
    this.hand = this.put(SPRITE_KEYS.hand, ALLEY_PLACES.shop + HAND.dx, HAND.top).setOrigin(0);

    this.dawn = scene.add.rectangle(0, 0, width, height, DAWN.color).setOrigin(0);
    this.dawn.setAlpha(this.dawnAlpha());
    this.bubble = scene.add.existing(new StreetBubble(scene));
    this.render(0);
  }

  /** 건물 안에 들어가 있는 동안에는 숨긴다 */
  setVisible(isVisible: boolean): void {
    this.street.setVisible(isVisible);
    this.dawn.setVisible(isVisible);
    if (!isVisible) this.bubble.setVisible(false);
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

  /** 이웃의 하트가 하나 찼다. count는 이제 몇 개인지. 떠나는 이웃은 하트가 다 차기 전에 사라져서 민구의 머리 위에 띄운다 */
  popHeart(friend: FriendId, count: number, onFill: () => void): void {
    this.heartPop?.view.destroy();
    const isStaying = this.stroll.castNow.get(friend)?.isWalking === false;
    this.heartPop = {
      over: isStaying ? friend : 'mingu',
      view: new HeartPop(this.scene, count, onFill),
    };
    this.street.add(this.heartPop.view);
  }

  /** 화면에서 누른 자리에 있는 것. 없으면 그 자리의 골목 좌표를 돌려준다 */
  tapAt(screenX: number, screenY: number): Spot | number {
    return tapIn(this.street, { x: screenX, y: screenY }, { spots: this.stroll.spots, areaOf });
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
    this.moveCamera(deltaMs);
    this.renderHeartPop(deltaMs);
    this.renderSpeech(deltaMs);
    this.renderMarks();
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
      if (id === 'bori' && !walker.isWalking) image.setTexture(SPRITE_KEYS.bori(this.boriPose));
    }
  }

  /** 앉아 있는 보리. 짖거나 꼬리를 흔들 때는 앉은 그림과 번갈아 보여 준다 */
  private get boriPose(): BoriPose {
    const { isBoriBarking, isBoriWagging } = this.stroll;
    const { now } = this.scene.time;
    if (isBoriBarking && isBlinkOn(now, BARK_INTERVAL_MS)) return 'bark';
    return isBoriWagging && isBlinkOn(now, WAG_INTERVAL_MS) ? 'wag' : 'sit';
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
    const { isVillainHere, passersby } = this.stroll;
    // 한결을 무서워하는 사람은 없다. 이야기에 겹치지 않게 비켜 줄 뿐이라 식은땀은 안 흘린다
    passersby.forEach((person, index) => {
      const { image, sweat } = this.passersby[index] ?? {};
      if (!image || !sweat) return;
      image.feetY += (PASSERBY_FEET_Y[person.heading] - image.feetY) * eased(deltaMs, LANE_EASE_MS);
      image.show(person);
      sweat
        .setVisible(person.isScared && !isVillainHere)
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

  /** 걸어 다닐 때만 표시를 띄운다. 이야기하는 동안에는 얼굴에 눈이 가야 한다. 말풍선에 가리는 표시는 감추므로 말풍선 다음에 부른다 */
  private renderMarks(): void {
    const { activity, spots, journey, speech } = this.stroll;
    const isFree = activity.kind === 'free';
    // 하트가 떠 있는 사람과 말을 건 이웃의 표시도, 가게 문의 손가락도 감춘다. 민구가 받아치는 동안 잠깐씩 나타나면 어수선하다
    const hiddenXs = [this.heartsX, speech && this.personX(speech.from)];
    const isShown = (spot: Spot): boolean =>
      !hiddenXs.includes(spot.x) && !this.bubble.covers(this.markRectOf(spot));
    this.marks.render(isFree ? spots.filter(isShown) : []);
    this.hand
      .setVisible(isFree && speech === null && isMorningOver(journey))
      .setY(HAND.top - this.marks.lift);
  }

  /** 표시가 뜨는 화면의 자리. 까딱이며 올라간 만큼은 빼야 말풍선 끝에 걸친 표시가 깜빡거리지 않는다 */
  private markRectOf(spot: Spot): Rect {
    const width = MARK_SIZE.width * STORY_STAGE_SCALE;
    const height = MARK_SIZE.height * STORY_STAGE_SCALE;
    const bottom = this.street.y + areaOf(spot).markBottom * STORY_STAGE_SCALE;
    return { left: this.toScreenX(spot.x) - width / 2, top: bottom - height, width, height };
  }

  /** 하트가 떠 있는 사람의 자리 */
  private get heartsX(): number | undefined {
    return this.heartPop ? this.personX(this.heartPop.over) : undefined;
  }

  /** 골목에 없는 사람이면 undefined */
  private personX(person: string | null): number | undefined {
    if (person === 'mingu') return this.stroll.mingu.x;
    const found = [...this.stroll.castNow].find(([id]) => id === person);
    return found?.[1].x;
  }

  private toScreenX(x: number): number {
    return this.street.x + toScreenPixel(x) * STORY_STAGE_SCALE;
  }

  /** 말풍선은 화면이 다 움직인 다음에 놓아야 걷는 사람의 머리 위에서 떨리지 않는다 */
  private renderSpeech(deltaMs: number): void {
    const { speech } = this.stroll;
    const speakerX = speech ? this.personX(speech.line.speaker) : undefined;
    if (!speech || speakerX === undefined) {
      this.bubble.setVisible(false);
      return;
    }
    const { bottom } = STREET_BUBBLE;
    const tipY = speech.line.speaker === 'bori' ? bottom.dog : bottom.person;
    this.bubble.render(deltaMs, speech, {
      x: this.toScreenX(speakerX),
      y: this.street.y + tipY * STORY_STAGE_SCALE,
    });
  }

  /** 하트는 걸어가는 사람을 따라간다 */
  private renderHeartPop(deltaMs: number): void {
    const { view } = this.heartPop ?? {};
    if (!view) return;
    view.render(deltaMs);
    if (view.isOver) {
      view.destroy();
      this.heartPop = null;
      return;
    }
    const viewLeft = -this.street.x / STORY_STAGE_SCALE;
    const x = Phaser.Math.Clamp(
      this.heartsX ?? view.x,
      viewLeft + HEARTS.edgeGap,
      viewLeft + this.viewWidth - HEARTS.edgeGap,
    );
    view.setPosition(toScreenPixel(x), HEARTS.bottom);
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

  private dawnAlpha(): number {
    return Math.min(errandsLeft(this.stroll.journey), ERRANDS_PER_MORNING) * DAWN.alphaPerErrand;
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

function areaOf({ target }: Spot): TapArea {
  switch (target.kind) {
    case 'enter':
      return target.id === 'shop' ? DOOR_AREA : ROOM_ENTRANCE_AREA;
    case 'errand': {
      const { from } = ERRANDS[target.id];
      return THING_AREAS[target.id] ?? (from === 'bori' ? DOG_AREA : PERSON_AREA);
    }
    case 'chat':
      return target.id === 'bori' ? DOG_AREA : PERSON_AREA;
    default:
      return PERSON_AREA;
  }
}
