import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { strollCueFor } from '../audio/strollCues';
import { abilityHelp } from '../core/abilities';
import { earningsWhenSkipped, journeyFrom, type Journey } from '../core/alley/journey';
import { heartsOf, skipShop } from '../core/alley/neighbors';
import type { PrepRun } from '../core/alley/prepGame';
import type { StrollTarget } from '../core/alley/spots';
import {
  Stroll,
  isMorningOver,
  isOnlyFavorLeft,
  type Activity,
  type StrollEvent,
} from '../core/alley/stroll';
import type { Heading } from '../core/alley/walker';
import { favorLabel } from '../core/favor';
import { signName } from '../core/shopName';
import { ABILITY_NAMES } from '../data/abilities';
import { FOLK_NAMES } from '../data/alley/cast';
import { GIFTS } from '../data/alley/errands';
import { FAVORS } from '../data/alley/favors';
import { PREPS } from '../data/alley/prep';
import { ROOM_IDS, type RoomId } from '../data/alley/rooms';
import { RUMORS } from '../data/alley/rumors';
import { MENU } from '../data/music/menu';
import { SMILE } from '../data/music/smile';
import { TEA_NAME } from '../data/tea';
import { readStars, readStartDay } from '../debug/urlOptions';
import { journeyStore } from '../storage/journeyStore';
import { saveStore } from '../storage/saveStore';
import { TextButton } from '../ui/TextButton';
import type { Rect } from '../ui/rect';
import { addHitZone } from '../ui/hitZone';
import { screenShapeOf, screenSizeOf } from '../ui/screen';
import { paletteColor } from '../ui/theme';
import { BrewOverlay } from './alley/BrewOverlay';
import { ChoiceOverlay } from './alley/ChoiceOverlay';
import { FightOverlay } from './alley/FightOverlay';
import { GameOverlay } from './alley/GameOverlay';
import { PreparationOverlay } from './alley/PreparationOverlay';
import { RoomView } from './alley/RoomView';
import { SliceOverlay } from './alley/SliceOverlay';
import { StatusView } from './alley/StatusView';
import { StreetView } from './alley/StreetView';
import { TalkOverlay } from './alley/TalkOverlay';
import { WhiskOverlay } from './alley/WhiskOverlay';
import { ZestOverlay } from './alley/ZestOverlay';
import { LAYOUTS, type AlleyLayout } from './alley/layout';
import type { Overlay } from './alley/overlay';
import { showToast, type ToastMessage } from './alley/toast';
import {
  StrollProgress,
  goToEvening,
  goToGame,
  goToTitle,
  readJourney,
  readStrollProgress,
  type ResumableScene,
} from './navigation';
import { addSkipButton } from './skipButton';
import { addSoundButton } from './soundButton';

/** 대사를 빠르게 넘기던 손이 새로 뜬 버튼을 고르거나 또 말을 걸지 않게, 하는 일이 바뀌면 잠깐 기다린다 */
const QUIET_MS = 350;
const OPEN_HIT_PADDING = { horizontal: 8, vertical: 6 } as const;
/** 문을 드나들거나 건너뛰어서 화면이 확 바뀔 때 어두운 데서 서서히 밝아진다 */
const CUT_FADE = {
  durationMs: 260,
  color: Phaser.Display.Color.IntegerToRGB(paletteColor('H')),
} as const;

/** 맞거나 딱밤이 들어가는 순간 화면이 흔들리는 시간과 세기 */
const SHAKES: Readonly<Partial<Record<StrollEvent['type'], readonly [ms: number, force: number]>>> =
  { flicked: [90, 0.006], hurt: [160, 0.01], downed: [240, 0.014] };

interface Session {
  readonly stroll: Stroll;
  readonly layout: AlleyLayout;
  readonly street: StreetView;
  readonly rooms: ReadonlyMap<RoomId, RoomView>;
  readonly status: StatusView;
  /** 골목에서는 가게로 가는 버튼이, 가게 안에서는 같은 자리에 문을 여는 버튼이 보인다 */
  readonly homeButton: TextButton;
  readonly openButton: TextButton;
  readonly exitButtons: Readonly<Record<RoomId, TextButton>>;
  readonly skipButton: TextButton;
}

/** 2판의 아침 골목. 규칙은 모두 Stroll에 있고, 여기서는 그리고 누른 것을 전한다 */
export class AlleyScene extends Phaser.Scene implements ResumableScene {
  /** 이어 갈 기록 없이 열었으면 null */
  private stroll: Stroll | null = null;
  private session: Session | null = null;
  /** 지금 화면에 얹은 것이 어떤 일을 위한 것인지. 일이 바뀔 때만 새로 얹는다 */
  private shownActivity: Activity | null = null;
  private overlay: Overlay | null = null;
  /** 화면을 돌리기 전에 듣던 대사 */
  private talkIndex = 0;
  private quietMs = 0;
  private isLeaving = false;

  constructor() {
    super('Alley');
  }

  init(data: unknown): void {
    const progress = readStrollProgress(data);
    const journey = readJourney(data) ?? visitedJourney();
    this.stroll = progress?.stroll ?? (journey && new Stroll(journey));
    this.talkIndex = progress?.talkIndex ?? 0;
    this.session = null;
    this.shownActivity = null;
    this.overlay = null;
    this.quietMs = 0;
    this.isLeaving = false;
  }

  resumeData(): object {
    const { overlay, stroll } = this;
    if (!stroll) return {};
    const talkIndex = overlay instanceof TalkOverlay ? overlay.lineIndex : 0;
    return { progress: new StrollProgress(stroll, talkIndex) };
  }

  create(): void {
    // 주소로 바로 열면 이어 갈 기록이 없다. 이어서 할지 처음부터 할지 타이틀에서 고른다
    if (!this.stroll) {
      goToTitle(this, 'second');
      return;
    }
    const { stroll } = this;
    const layout = LAYOUTS[screenShapeOf(this)];
    const street = new StreetView(this, layout, stroll, signName(saveStore.data.shopName));
    const rooms = new Map(ROOM_IDS.map((id) => [id, new RoomView(this, layout, stroll, id)]));
    addHitZone(this, { left: 0, top: 0, ...screenSizeOf(this) }, () => this.tapStage());
    const status = new StatusView(this, layout.status, stroll.journey);
    const addDoorButton = (rect: Rect, label: string, target: StrollTarget): TextButton =>
      this.add.existing(
        new TextButton(this, {
          rect,
          label,
          onPress: () => stroll.approach(target),
          hitPadding: OPEN_HIT_PADDING,
        }),
      );
    const { mainButton, upperButton } = layout;
    const addExitButton = (rect: Rect) => addDoorButton(rect, '나가기', { kind: 'exit' });
    this.session = {
      stroll,
      layout,
      street,
      rooms,
      status,
      homeButton: addDoorButton(mainButton, '가게로', { kind: 'enter', id: 'shop' }),
      openButton: addDoorButton(mainButton, '가게 열기', { kind: 'open' }),
      exitButtons: { shop: addExitButton(upperButton), teahouse: addExitButton(mainButton) },
      skipButton: addSkipButton(this, () => stroll.skip()),
    };
    this.listenToKeys(stroll);
    addSoundButton(this);
    // 소리 크기 화면에 덮여 멈춘 채로 돌리면 update가 불리지 않는다. 빈 골목으로 보이지 않게 한 번 그려 둔다
    this.update(0, 0);
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.session || this.isLeaving) return;
    const { stroll, homeButton, openButton, exitButtons } = this.session;
    this.quietMs = Math.max(0, this.quietMs - deltaMs);
    this.input.enabled = this.quietMs === 0;
    this.overlay?.update(deltaMs);
    stroll.update(deltaMs);
    journeyStore.keepMorning(stroll.journey);
    for (const event of stroll.drainEvents()) this.showEvent(this.session, event);
    this.showActivity(this.session);
    const isFree = stroll.activity.kind === 'free';
    homeButton.setVisible(isFree && stroll.room === null);
    openButton.setVisible(isFree && stroll.room === 'shop');
    for (const id of ROOM_IDS) exitButtons[id].setVisible(isFree && stroll.room === id);
    this.renderStage(this.session, deltaMs);
    // 같은 곡이면 끊기지 않고 이어진다
    gameAudio.playMusic(stroll.isVillainHere ? SMILE : MENU);
  }

  /** 건물 안에 있으면 그 방을, 아니면 골목을 보여 준다 */
  private renderStage({ stroll, street, rooms }: Session, deltaMs: number): void {
    street.setVisible(stroll.room === null);
    for (const [id, view] of rooms) view.setVisible(stroll.room === id);
    const room = stroll.room && rooms.get(stroll.room);
    if (room) room.render();
    else street.render(deltaMs);
  }

  private tapStage(): void {
    if (!this.session) return;
    const { stroll, street, rooms } = this.session;
    const { x, y } = this.input.activePointer;
    const tapped = ((stroll.room && rooms.get(stroll.room)) ?? street).tapAt(x, y);
    if (typeof tapped === 'number') stroll.walkTo(tapped);
    else stroll.approach(tapped.target);
  }

  private listenToKeys(stroll: Stroll): void {
    const { keyboard } = this.input;
    if (!keyboard) return;
    const held = new Set<Heading>();
    const steer = () => stroll.steer([...held].at(-1) ?? null);
    // 소리 크기 화면이 덮거나 창을 벗어난 사이에 손을 떼면 keyup이 오지 않는다. 혼자 계속 걷지 않게 멈춘다
    const release = () => {
      held.clear();
      steer();
    };
    this.events.on(Phaser.Scenes.Events.PAUSE, release);
    this.game.events.on(Phaser.Core.Events.BLUR, release);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.PAUSE, release);
      this.game.events.off(Phaser.Core.Events.BLUR, release);
    });
    for (const [key, heading] of [
      ['LEFT', -1],
      ['RIGHT', 1],
      ['A', -1],
      ['D', 1],
    ] as const) {
      keyboard.on(`keydown-${key}`, () => {
        held.add(heading);
        steer();
      });
      keyboard.on(`keyup-${key}`, () => {
        held.delete(heading);
        steer();
      });
    }
    for (const key of ['SPACE', 'ENTER', 'UP']) {
      keyboard.on(`keydown-${key}`, ({ repeat }: KeyboardEvent) => {
        if (!repeat && this.quietMs === 0) stroll.interact();
      });
    }
  }

  private showEvent({ stroll, layout, street, status }: Session, event: StrollEvent): void {
    if (event.type === 'skipped') {
      this.fadeIntoView();
      return;
    }
    if (event.type === 'befriended') {
      street.popHeart(event.friend, event.count, () => gameAudio.playSfx('heart'));
      return;
    }
    const { id, ...options } = strollCueFor(event);
    gameAudio.playSfx(id, options);
    const shake = SHAKES[event.type];
    if (shake) this.cameras.main.shake(...shake);
    const { activity } = stroll;
    switch (event.type) {
      case 'pushed':
        street.heaveOnce();
        return;
      case 'flicked':
        if (activity.kind === 'fight') street.popWord(activity.foe, '딱!');
        return;
      case 'dodged':
        street.popWord('mingu', '휙');
        return;
      case 'hurt':
      case 'downed':
        street.popWord('mingu', '퍽!');
        return;
      case 'flawless':
        status.render(stroll.journey);
        showToast(this, layout.toast, flawlessMessage(event));
        return;
      case 'rewarded':
        status.render(stroll.journey);
        street.brighten();
        showToast(this, layout.toast, rewardMessage(event, stroll));
        return;
      case 'promised':
        showToast(this, layout.toast, promisedMessage(event));
        return;
      case 'rumored':
        showToast(this, layout.toast, {
          title: '소문을 들었어요!',
          detail: RUMORS[event.rumor].toast,
        });
        return;
      case 'moved':
        this.fadeIntoView();
        return;
      case 'brewed':
        status.render(stroll.journey);
        street.brighten();
        showToast(this, layout.toast, brewedMessage(event));
        return;
      case 'prepped':
        showToast(this, layout.toast, preppedMessage(event));
    }
  }

  private fadeIntoView(): void {
    const { r, g, b } = CUT_FADE.color;
    this.cameras.main.fadeIn(CUT_FADE.durationMs, r, g, b);
    this.quietMs = QUIET_MS;
  }

  /** 하는 일이 바뀌면 앞의 것을 치우고 새로 얹는다 */
  private showActivity(session: Session): void {
    const { skipButton, stroll } = session;
    const { activity } = stroll;
    if (activity === this.shownActivity) return;
    this.overlay?.destroy();
    this.overlay = this.createOverlay(session, activity);
    this.children.bringToTop(skipButton.setVisible(stroll.canSkip));
    this.shownActivity = activity;
    this.quietMs = QUIET_MS;
    this.input.enabled = false;
  }

  private createOverlay({ stroll, layout }: Session, activity: Activity): Overlay | null {
    switch (activity.kind) {
      case 'walk':
      case 'talk': {
        if (activity.lines.length === 0) return null;
        const startIndex = this.talkIndex;
        this.talkIndex = 0;
        return new TalkOverlay(this, activity.lines, {
          startIndex,
          heartsOf: (friend) => heartsOf(stroll.journey, friend),
          onFinish: () => stroll.finishTalk(),
        });
      }
      case 'choose':
        return new ChoiceOverlay(this, layout, activity.labels, (index) => stroll.choose(index));
      case 'push':
      case 'timing':
      case 'run':
        return new GameOverlay(this, layout.gamePanel, activity, () => stroll.press());
      case 'brew':
        return new BrewOverlay(this, layout.brewPanel, activity.game, () => stroll.press());
      case 'cook':
        return this.createPrepOverlay(layout.prepPanel, activity.run);
      case 'fight':
        return new FightOverlay(this, layout.fight, activity, {
          onDodge: (move) => stroll.dodge(move),
          onFlick: () => stroll.press(),
        });
      case 'prepare':
        return new PreparationOverlay(this, layout, stroll.journey, {
          onOpen: () => this.openShop(stroll),
          onSkip: () => this.skipShop(stroll),
          onBack: () => stroll.stopPreparing(),
        });
      default:
        return null;
    }
  }

  private createPrepOverlay(rect: Rect, run: PrepRun): Overlay {
    switch (run.id) {
      case 'whisk':
        return new WhiskOverlay(this, rect, run.game);
      case 'zest':
        return new ZestOverlay(this, rect, run.game);
      case 'slice':
        return new SliceOverlay(this, rect, run.game);
    }
  }

  private openShop({ journey }: Stroll): void {
    this.isLeaving = true;
    goToGame(this, journey.day, journey);
  }

  private skipShop({ journey }: Stroll): void {
    this.isLeaving = true;
    goToEvening(this, skipShop(journey), earningsWhenSkipped(journey));
  }
}

/** 주소에 날짜를 적었으면 그날 아침. 안 적었으면 null */
function visitedJourney(): Journey | null {
  const day = readStartDay();
  return day === null ? null : journeyFrom(day, readStars());
}

function flawlessMessage({
  gain,
}: Extract<StrollEvent, { readonly type: 'flawless' }>): ToastMessage {
  return {
    title: gain ? `${ABILITY_NAMES[gain]} +1` : '완벽한 승리!',
    detail: '한 대도 안 맞고 이겼어요!',
  };
}

function brewedMessage({
  isFirst,
  price,
}: Extract<StrollEvent, { readonly type: 'brewed' }>): ToastMessage {
  return isFirst
    ? { title: '차를 배웠어요!', detail: '오늘부터 차를 찾는 손님이 와요' }
    : { title: `오늘의 ${TEA_NAME}`, detail: `한 잔에 ${price}씩 받아요` };
}

function preppedMessage({
  id,
  stars,
  bonus,
}: Extract<StrollEvent, { readonly type: 'prepped' }>): ToastMessage {
  const { name, cakeName } = PREPS[id];
  return {
    title: stars > 0 ? `${name} 별 ${stars}개!` : `${name} 끝!`,
    detail: `오늘 ${cakeName}마다 ${bonus}씩 더 받아요`,
  };
}

function promisedMessage({
  favor: id,
}: Extract<StrollEvent, { readonly type: 'promised' }>): ToastMessage {
  const { from, favor } = FAVORS[id];
  return {
    title: '부탁을 맡았어요!',
    detail: `${FOLK_NAMES[from]}: ${favorLabel(favor.goal).join(' ')} +${favor.reward}`,
  };
}

function rewardMessage(
  { gain, gift }: Extract<StrollEvent, { readonly type: 'rewarded' }>,
  { journey }: Stroll,
): ToastMessage {
  if (gift) return { title: GIFTS[gift].name, detail: GIFTS[gift].help };
  if (!gain) return { title: '고마워요!', detail: '' };
  const detail = whatsNext(journey) ?? abilityHelp(gain, journey.abilities) ?? '';
  return { title: `${ABILITY_NAMES[gain]} +1`, detail };
}

/** 더 도울 일이 없을 때 이제 무엇을 하면 되는지. 도울 일이 남았으면 null */
function whatsNext(journey: Journey): string | null {
  if (isMorningOver(journey)) return '해가 다 떴어요. 이제 가게로!';
  return isOnlyFavorLeft(journey) ? '민구에게 부탁이 있는 이웃이 있어요' : null;
}
