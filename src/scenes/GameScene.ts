import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { Day } from '../core/day';
import { dayConfigFor } from '../core/economy';
import { openingLines } from '../core/guide';
import { createRng } from '../core/rng';
import { recordDay } from '../core/save';
import { signName } from '../core/shopName';
import { isTimeStopped, tutorialFor, tutorialStep } from '../core/tutorial';
import { DAYS } from '../data/days';
import { MENU } from '../data/music/menu';
import { SHOP_DAY, SHOP_DAY_CLOSING_BPM } from '../data/music/shopDay';
import { TALK_SFX } from '../data/sfx';
import { SPEAKER_NAMES } from '../data/story';
import { attachGameDebug } from '../debug/gameDebug';
import { isDebugMode, readSeed } from '../debug/urlOptions';
import { saveStore } from '../storage/saveStore';
import { Talk } from '../ui/Talk';
import { showBigWord } from '../ui/bigWord';
import { SPRITE_KEYS } from '../ui/sprites';
import { UI_COLORS } from '../ui/theme';
import { KitchenView } from './game/KitchenView';
import { TutorialView } from './game/TutorialView';
import { OPENING_TALK_TOP, OPENING_WORD } from './game/layout';
import { goToDaySelect, goToResult, readDay, readIsRestart, restartGame } from './navigation';
import { addSoundButton } from './soundButton';

/** "READY..."를 보여 주고 문을 열기까지. 하루의 시간이 흐르기 전의 연출이고, 주방 버튼은 미리 눌러 둘 수 있다 */
const READY_MS = 900;
/** "OPEN!"은 장사가 시작된 뒤에도 잠깐 남는다 */
const OPEN_MS = 800;
/** 문을 닫고 정산 화면으로 넘어가기 전에 마지막 연출을 보여 주는 시간 */
const RESULT_DELAY_MS = 1200;
/** 문을 열기 전에 앞 화면의 음악이 잦아드는 시간. READY가 사라지기 전에 조용해져야 장사 곡이 힘차게 시작한다 */
const OPENING_FADE_SEC = 0.4;
/** 문을 닫을 때 음악이 잦아드는 시간. 정산 화면으로 넘어가기 전에 끝난다 */
const CLOSING_FADE_SEC = 1;

interface Session {
  readonly day: Day;
  readonly view: KitchenView;
  /** 새미가 짚어 주지 않는 날은 null */
  readonly tutorial: TutorialView | null;
  /** 문 열기 전에 새미가 하는 말. 할 말이 없는 날이거나 다 들었으면 null */
  talk: Talk | null;
  /** READY가 사라지고 하루의 시간이 흐르는지 */
  isRunning: boolean;
}

export class GameScene extends Phaser.Scene {
  private dayNumber = 1;
  private isRestart = false;
  private session: Session | null = null;
  private speed = 1;

  constructor() {
    super('Game');
  }

  init(data: unknown): void {
    this.dayNumber = readDay(data) ?? saveStore.data.unlockedDay;
    this.isRestart = readIsRestart(data);
    this.session = null;
    this.speed = 1;
  }

  create(): void {
    const plan = DAYS[this.dayNumber - 1];
    if (!plan) {
      goToDaySelect(this);
      return;
    }
    // 화면이 흔들릴 때 가장자리에 드러나는 색. 정하지 않으면 어두운 줄이 번쩍인다
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    const day = new Day(dayConfigFor(plan, saveStore.data.upgrades), createRng(readSeed()));
    // 문을 닫으면 그날 돈이 이미 저장돼 있다. 정산을 못 보고 나가지 않게 그 뒤로는 막는다
    const beforeClosed = (leave: () => void) => () => {
      if (day.phase !== 'closed') leave();
    };
    const restart = beforeClosed(() => restartGame(this, this.dayNumber));
    const view = new KitchenView(this, day, {
      title: `${this.dayNumber}일차`,
      shopName: signName(saveStore.data.shopName),
      decorLevel: saveStore.data.upgrades.decor,
      onRestart: restart,
      onQuit: beforeClosed(() => goToDaySelect(this)),
    });
    const lines = tutorialFor(saveStore.data, this.dayNumber);
    const tutorial = lines && new TutorialView(this, view, lines);
    const opening = this.isRestart ? [] : openingLines(saveStore.data, this.dayNumber);
    const face = SPRITE_KEYS.saemiFace('calm');
    const talkLines = opening.map((text) => ({
      name: SPEAKER_NAMES.saemi,
      face,
      text,
      voice: TALK_SFX.saemi,
    }));
    const talk = talkLines.length > 0 ? new Talk(this, talkLines, OPENING_TALK_TOP) : null;
    this.session = { day, view, tutorial, talk, isRunning: false };
    if (talk) gameAudio.playMusic(MENU);
    else this.announceOpening(this.session);
    addSoundButton(this);

    this.input.keyboard?.on('keydown-R', restart);
    if (isDebugMode()) {
      attachGameDebug(this, {
        setSpeed: (speed) => (this.speed = speed),
        skipToClosing: () => day.fastForwardToClosing(),
      });
    }
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.session) return;
    const { isRunning, talk, view, tutorial } = this.session;
    if (isRunning) {
      this.updateDay(this.session, deltaMs);
      return;
    }
    view.render([]);
    tutorial?.render(null);
    if (talk) this.updateTalk(this.session, talk, deltaMs);
  }

  private updateTalk(session: Session, talk: Talk, deltaMs: number): void {
    talk.update(deltaMs);
    if (!talk.isFinished) return;
    talk.destroy();
    session.talk = null;
    this.announceOpening(session);
  }

  private announceOpening(session: Session): void {
    gameAudio.stopMusic(OPENING_FADE_SEC);
    showBigWord(this, 'ready', { ...OPENING_WORD, durationMs: READY_MS });
    this.time.delayedCall(READY_MS, () => {
      session.isRunning = true;
      showBigWord(this, 'open', { ...OPENING_WORD, durationMs: OPEN_MS });
    });
  }

  private updateDay({ day, view, tutorial }: Session, deltaMs: number): void {
    const step = tutorial && tutorialStep(day, view.selectedPlate);
    if (!isTimeStopped(day, step)) day.update(deltaMs * this.speed);

    const events = day.drainEvents();
    view.render(events);
    tutorial?.render(step);
    if (events.some((event) => event.type === 'closed')) this.finishDay(day);
    updateMusic(day);
  }

  /** 정산 화면을 다시 열어도 돈이 두 번 들어오지 않게, 저장은 문을 닫는 순간 한 번만 한다 */
  private finishDay(day: Day): void {
    const result = day.result();
    saveStore.save(recordDay(saveStore.data, this.dayNumber, result));
    this.time.delayedCall(RESULT_DELAY_MS, () => goToResult(this, this.dayNumber, result));
  }
}

/** 문을 연 순간 음악을 틀고, 마감이 다가오면 빨라진다. 매 프레임 불러도 곡이 처음으로 돌아가지 않는다 */
function updateMusic(day: Day): void {
  if (day.phase === 'closed') gameAudio.stopMusic(CLOSING_FADE_SEC);
  else gameAudio.playMusic(SHOP_DAY, day.isClosingSoon ? SHOP_DAY_CLOSING_BPM : SHOP_DAY.bpm);
}
