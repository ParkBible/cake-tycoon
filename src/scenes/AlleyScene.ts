import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { abilityHelp } from '../core/abilities';
import { NEW_JOURNEY } from '../core/alley/journey';
import { Stroll, isMorningOver, type Activity, type StrollEvent } from '../core/alley/stroll';
import type { Heading } from '../core/alley/walker';
import { signName } from '../core/shopName';
import { ABILITY_NAMES } from '../data/abilities';
import { GIFTS } from '../data/alley/errands';
import { MENU } from '../data/music/menu';
import type { SfxId } from '../data/sfx';
import { saveStore } from '../storage/saveStore';
import { TextButton } from '../ui/TextButton';
import { addHitZone } from '../ui/hitZone';
import { screenShapeOf, screenSizeOf } from '../ui/screen';
import { ChoiceOverlay } from './alley/ChoiceOverlay';
import { FightOverlay } from './alley/FightOverlay';
import { GameOverlay } from './alley/GameOverlay';
import { PreparationOverlay } from './alley/PreparationOverlay';
import { StatusView } from './alley/StatusView';
import { StreetView } from './alley/StreetView';
import { TalkOverlay } from './alley/TalkOverlay';
import { LAYOUTS, type AlleyLayout } from './alley/layout';
import type { Overlay } from './alley/overlay';
import { showToast, type ToastMessage } from './alley/toast';
import {
  StrollProgress,
  goToGame,
  readJourney,
  readStrollProgress,
  type ResumableScene,
} from './navigation';
import { addSoundButton } from './soundButton';

/** 대사를 빠르게 넘기던 손이 새로 뜬 버튼을 고르거나 또 말을 걸지 않게, 하는 일이 바뀌면 잠깐 기다린다 */
const QUIET_MS = 350;
const OPEN_HIT_PADDING = { horizontal: 8, vertical: 6 } as const;

const EVENT_SFX: Readonly<Record<StrollEvent['type'], SfxId>> = {
  rewarded: 'favor',
  pushed: 'push',
  hit: 'serve',
  missed: 'rejected',
  jumped: 'jump',
  splashed: 'splash',
  barked: 'bark',
  flawless: 'favor',
  ducked: 'duck',
  dodged: 'dodge',
  flicked: 'flick',
  hurt: 'hurt',
  downed: 'downed',
  rescued: 'bark',
};
/** 맞거나 딱밤이 들어가는 순간 화면이 흔들리는 시간과 세기 */
const SHAKES: Readonly<Partial<Record<StrollEvent['type'], readonly [ms: number, force: number]>>> =
  { flicked: [90, 0.006], hurt: [160, 0.01], downed: [240, 0.014] };

interface Session {
  readonly stroll: Stroll;
  readonly layout: AlleyLayout;
  readonly street: StreetView;
  readonly status: StatusView;
  readonly openButton: TextButton;
}

/** 2판의 아침 골목. 규칙은 모두 Stroll에 있고, 여기서는 그리고 누른 것을 전한다 */
export class AlleyScene extends Phaser.Scene implements ResumableScene {
  private stroll = new Stroll(NEW_JOURNEY);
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
    this.stroll = progress?.stroll ?? new Stroll(readJourney(data) ?? NEW_JOURNEY);
    this.talkIndex = progress?.talkIndex ?? 0;
    this.session = null;
    this.shownActivity = null;
    this.overlay = null;
    this.quietMs = 0;
    this.isLeaving = false;
  }

  resumeData(): object {
    const { overlay } = this;
    const talkIndex = overlay instanceof TalkOverlay ? overlay.lineIndex : 0;
    return { progress: new StrollProgress(this.stroll, talkIndex) };
  }

  create(): void {
    const { stroll } = this;
    const layout = LAYOUTS[screenShapeOf(this)];
    const street = new StreetView(this, layout, stroll, signName(saveStore.data.shopName));
    addHitZone(this, { left: 0, top: 0, ...screenSizeOf(this) }, () => this.tapStreet());
    const status = new StatusView(this, layout.status, stroll.journey);
    const openButton = this.add.existing(
      new TextButton(this, {
        rect: layout.openButton,
        label: '가게 열기',
        onPress: () => stroll.approach({ kind: 'door' }),
        hitPadding: OPEN_HIT_PADDING,
      }),
    );
    this.session = { stroll, layout, street, status, openButton };
    this.listenToKeys();
    addSoundButton(this);
    gameAudio.playMusic(MENU);
    // 소리 크기 화면에 덮여 멈춘 채로 돌리면 update가 불리지 않는다. 빈 골목으로 보이지 않게 한 번 그려 둔다
    this.update(0, 0);
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.session || this.isLeaving) return;
    const { stroll, street, openButton } = this.session;
    this.quietMs = Math.max(0, this.quietMs - deltaMs);
    this.input.enabled = this.quietMs === 0;
    this.overlay?.update(deltaMs);
    stroll.update(deltaMs);
    for (const event of stroll.drainEvents()) this.showEvent(this.session, event);
    this.showActivity(this.session);
    openButton.setVisible(stroll.activity.kind === 'free');
    street.render(deltaMs);
  }

  private tapStreet(): void {
    if (!this.session) return;
    const { stroll, street } = this.session;
    const { x, y } = this.input.activePointer;
    const tapped = street.tapAt(x, y);
    if (typeof tapped === 'number') stroll.walkTo(tapped);
    else stroll.approach(tapped.target);
  }

  private listenToKeys(): void {
    const { keyboard } = this.input;
    if (!keyboard) return;
    const { stroll } = this;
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
    gameAudio.playSfx(EVENT_SFX[event.type]);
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
    }
  }

  /** 하는 일이 바뀌면 앞의 것을 치우고 새로 얹는다 */
  private showActivity(session: Session): void {
    const { activity } = session.stroll;
    if (activity === this.shownActivity) return;
    this.overlay?.destroy();
    this.overlay = this.createOverlay(session, activity);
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
        return new TalkOverlay(this, activity.lines, startIndex, () => stroll.finishTalk());
      }
      case 'choose':
        return new ChoiceOverlay(this, layout, activity.labels, (index) => stroll.choose(index));
      case 'push':
      case 'timing':
      case 'run':
        return new GameOverlay(this, layout.gamePanel, activity, () => stroll.press());
      case 'fight':
        return new FightOverlay(this, layout.fight, activity, {
          onDodge: (move) => stroll.dodge(move),
          onFlick: () => stroll.press(),
        });
      case 'prepare':
        return new PreparationOverlay(this, layout.preparation, stroll.journey, {
          onOpen: () => this.openShop(),
          onBack: () => stroll.stopPreparing(),
        });
      default:
        return null;
    }
  }

  private openShop(): void {
    this.isLeaving = true;
    const { journey } = this.stroll;
    goToGame(this, journey.day, journey);
  }
}

function flawlessMessage({
  gain,
}: Extract<StrollEvent, { readonly type: 'flawless' }>): ToastMessage {
  return {
    title: gain ? `${ABILITY_NAMES[gain]} +1` : '완벽한 승리!',
    detail: '한 대도 안 맞고 이겼어요!',
  };
}

function rewardMessage(
  { gain, gift }: Extract<StrollEvent, { readonly type: 'rewarded' }>,
  { journey }: Stroll,
): ToastMessage {
  if (gift) return { title: GIFTS[gift].name, detail: GIFTS[gift].help };
  if (!gain) return { title: '고마워요!', detail: '' };
  const detail = isMorningOver(journey)
    ? '해가 다 떴어요. 이제 가게를 열 시간!'
    : (abilityHelp(gain, journey.abilities) ?? '');
  return { title: `${ABILITY_NAMES[gain]} +1`, detail };
}
