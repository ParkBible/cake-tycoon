import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { shopBriefing } from '../core/alley/briefing';
import { promisedFavor, type Journey } from '../core/alley/journey';
import { recordShop } from '../core/alley/neighbors';
import { knowsPopular } from '../core/alley/rumors';
import { shopDayFor } from '../core/alley/shopDay';
import { Day, type DayResult } from '../core/day';
import { dayConfigFor } from '../core/economy';
import { openingLines } from '../core/guide';
import { createRng } from '../core/rng';
import { recordDay } from '../core/save';
import { signName } from '../core/shopName';
import { isTimeStopped, tutorialFor, tutorialStep } from '../core/tutorial';
import { DAYS } from '../data/days';
import { CAKE_FLIGHT_MS } from '../data/effects';
import { MENU } from '../data/music/menu';
import { SHOP_DAY, SHOP_DAY_CLOSING_BPM, SHOP_DAY_RUSH_BPM } from '../data/music/shopDay';
import { TALK_SFX } from '../data/sfx';
import { SPEAKER_NAMES } from '../data/story';
import { attachGameDebug } from '../debug/gameDebug';
import { isDebugMode, readSeed } from '../debug/urlOptions';
import { journeyStore } from '../storage/journeyStore';
import { saveStore } from '../storage/saveStore';
import { Talk, type TalkLine } from '../ui/Talk';
import type { TextButton } from '../ui/TextButton';
import { showBigWord } from '../ui/bigWord';
import { screenShapeOf } from '../ui/screen';
import { SPRITE_KEYS } from '../ui/sprites';
import { UI_COLORS } from '../ui/theme';
import { NEIGHBOR_WORDS_MS } from './game/EventEffects';
import { KitchenView } from './game/KitchenView';
import { TutorialView } from './game/TutorialView';
import { kitchenLayoutOf } from './game/layout';
import {
  GameProgress,
  JourneyPass,
  goToAlley,
  goToDaySelect,
  goToResult,
  readDay,
  readFinished,
  readIsRestart,
  readJourney,
  readProgress,
  restartGame,
  type GameProgressState,
  type ResumableScene,
} from './navigation';
import { addSkipButton } from './skipButton';
import { addSoundButton } from './soundButton';

/** "READY..."를 보여 주고 문을 열기까지. 하루의 시간이 흐르기 전의 연출이고, 주방 버튼은 미리 눌러 둘 수 있다 */
const READY_MS = 900;
/** "OPEN!"은 장사가 시작된 뒤에도 잠깐 남는다 */
const OPEN_MS = 800;
/** 문을 닫고 정산 화면으로 넘어가기 전에 마지막 연출을 보여 주는 시간 */
const RESULT_DELAY_MS = 1200;
/** 골목을 다녀온 날은 마지막 손님이 이웃일 수 있다. 케이크를 받고 하는 말까지 다 보여 준다 */
const ALLEY_RESULT_DELAY_MS = CAKE_FLIGHT_MS + NEIGHBOR_WORDS_MS;
/** 문을 열기 전에 앞 화면의 음악이 잦아드는 시간. READY가 사라지기 전에 조용해져야 장사 곡이 힘차게 시작한다 */
const OPENING_FADE_SEC = 0.4;
/** 문을 닫을 때 음악이 잦아드는 시간. 정산 화면으로 넘어가기 전에 끝난다 */
const CLOSING_FADE_SEC = 1;

const NEW_DAY_STATE: GameProgressState = {
  selectedPlate: null,
  talkIndex: 0,
  isRunning: false,
  speed: 1,
};
/** 하던 날을 다시 시작할 때. 방금 들은 말이라 새미가 되풀이하지 않는다 */
const RESTARTED_DAY_STATE: GameProgressState = { ...NEW_DAY_STATE, talkIndex: null };

interface Opening {
  readonly talk: Talk;
  readonly skipButton: TextButton;
}

interface Session {
  readonly day: Day;
  readonly view: KitchenView;
  /** 새미가 짚어 주지 않는 날은 null */
  readonly tutorial: TutorialView | null;
  /** 문 열기 전에 새미가 하는 말. 할 말이 없는 날이거나 다 들었으면 null */
  opening: Opening | null;
  /** READY가 사라지고 하루의 시간이 흐르는지 */
  isRunning: boolean;
}

export class GameScene extends Phaser.Scene implements ResumableScene {
  private dayNumber = 1;
  /** 골목을 다녀온 날이면 2판의 기록. 그 장사는 1판의 저장에 섞이지 않는다 */
  private journey: Journey | null = null;
  /** 다시 하는 장사면 앞서 끝까지 한 결과. 1판은 번 돈을 이미 챙겨서 늘 null이다 */
  private finished: DayResult | null = null;
  /** 화면을 돌려서 새로 만들 때 넘겨받은 하던 장사. 새로 시작하는 날이면 null */
  private dayInProgress: Day | null = null;
  private initialState = NEW_DAY_STATE;
  private session: Session | null = null;
  private speed = 1;

  constructor() {
    super('Game');
  }

  init(data: unknown): void {
    this.dayNumber = readDay(data) ?? saveStore.data.unlockedDay;
    this.journey = readJourney(data);
    this.finished = readFinished(data);
    const progress = readProgress(data);
    this.dayInProgress = progress?.day ?? null;
    const newDayState = readIsRestart(data) ? RESTARTED_DAY_STATE : NEW_DAY_STATE;
    this.initialState = progress?.state ?? newDayState;
    this.session = null;
    this.speed = this.initialState.speed;
  }

  resumeData(): object {
    const { finished } = this;
    const pass = this.journey && new JourneyPass(this.journey);
    if (!this.session) return { day: this.dayNumber, pass, finished };
    const { day, view, opening, isRunning } = this.session;
    const progress = new GameProgress(day, {
      selectedPlate: view.selectedPlate,
      talkIndex: opening && opening.talk.lineIndex,
      isRunning,
      speed: this.speed,
    });
    return { day: this.dayNumber, progress, pass, finished };
  }

  create(): void {
    const plan = DAYS[this.dayNumber - 1];
    if (!plan) {
      goToDaySelect(this);
      return;
    }
    // 화면이 흔들릴 때 가장자리에 드러나는 색. 정하지 않으면 어두운 줄이 번쩍인다
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    const { selectedPlate, talkIndex, isRunning } = this.initialState;
    const { journey, finished } = this;
    const { upgrades } = journey ?? saveStore.data;
    const config = journey ? shopDayFor(journey, plan) : dayConfigFor(plan, upgrades);
    const day = this.dayInProgress ?? new Day(config, createRng(readSeed()));
    // 문을 닫으면 그날 돈이 이미 저장돼 있다. 정산을 못 보고 나가지 않게 그 뒤로는 막는다
    const beforeClosed = (leave: () => void) => () => {
      if (day.phase !== 'closed') leave();
    };
    const restart = beforeClosed(() => restartGame(this, this.dayNumber, journey, finished));
    const layout = kitchenLayoutOf(screenShapeOf(this));
    const view = new KitchenView(this, layout, day, {
      title: `${this.dayNumber}일차`,
      shopName: signName(saveStore.data.shopName),
      decorLevel: upgrades.decor,
      favorFrom: (journey && promisedFavor(journey))?.from ?? null,
      isPopularKnown: !journey || knowsPopular(journey),
      selectedPlate,
      onRestart: restart,
      onQuit: beforeClosed(() => this.quit()),
    });
    const lines = tutorialFor(saveStore.data, this.dayNumber);
    const tutorial = lines && new TutorialView(this, view, lines);
    const opening = talkIndex === null ? null : this.openTalk(layout.openingTalkTop, talkIndex);
    this.session = { day, view, tutorial, opening, isRunning };
    if (opening) gameAudio.playMusic(MENU);
    else if (!isRunning) this.announceOpening(this.session);
    if (day.phase === 'closed') this.scheduleResult(day.result());
    addSoundButton(this);

    this.input.keyboard?.on('keydown-R', restart);
    if (isDebugMode()) {
      attachGameDebug(this, {
        speed: this.speed,
        setSpeed: (speed) => (this.speed = speed),
        skipToClosing: () => day.fastForwardToClosing(),
      });
    }
    // 소리 크기 화면에 덮여 멈춘 채로 돌리면 update가 불리지 않는다. 빈 가게로 보이지 않게 한 번 그려 둔다
    this.update(0, 0);
  }

  override update(_time: number, deltaMs: number): void {
    if (!this.session) return;
    const { isRunning, opening, view, tutorial } = this.session;
    if (isRunning) {
      this.updateDay(this.session, deltaMs);
      return;
    }
    view.render([]);
    tutorial?.render(null);
    if (!opening) return;
    opening.talk.update(deltaMs);
    if (opening.talk.isFinished) this.closeTalk();
  }

  /** 다시 하던 장사를 그만두면 앞서 번 돈이 사라지지 않게 그 정산으로 돌아간다 */
  private quit(): void {
    const { journey, finished } = this;
    if (!journey) goToDaySelect(this);
    else if (finished) goToResult(this, this.dayNumber, finished, journey);
    else goToAlley(this, journey);
  }

  /** 문 열기 전에 새미가 할 말이 있으면 대화창을 띄운다 */
  private openTalk(boxTop: number, startIndex: number): Opening | null {
    const texts = this.journey
      ? shopBriefing(this.journey)
      : openingLines(saveStore.data, this.dayNumber);
    const lines = texts.map((text): TalkLine => ({
      name: SPEAKER_NAMES.saemi,
      standing: SPRITE_KEYS.saemiStanding('calm'),
      text,
      voice: TALK_SFX.saemi,
    }));
    if (lines.length === 0) return null;
    return {
      talk: new Talk(this, lines, { boxTop, startIndex, isBackgroundDimmed: true }),
      skipButton: addSkipButton(this, () => this.closeTalk(), { dialogTop: boxTop }),
    };
  }

  /** 새미의 말을 다 들었거나 건너뛰었다. 이제 문을 연다 */
  private closeTalk(): void {
    if (!this.session?.opening) return;
    const { talk, skipButton } = this.session.opening;
    talk.destroy();
    skipButton.destroy();
    this.session.opening = null;
    this.announceOpening(this.session);
  }

  private announceOpening(session: Session): void {
    const { openingWord } = session.view.layout;
    gameAudio.stopMusic(OPENING_FADE_SEC);
    showBigWord(this, 'ready', { ...openingWord, durationMs: READY_MS });
    this.time.delayedCall(READY_MS, () => {
      session.isRunning = true;
      showBigWord(this, 'open', { ...openingWord, durationMs: OPEN_MS });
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

  /**
   * 정산 화면을 다시 열어도 돈이 두 번 들어오지 않게, 저장은 문을 닫는 순간 한 번만 한다.
   * 골목을 다녀온 날은 번 돈과 이웃의 부탁을 지켰는지만 적어 두고, 돈은 저녁에 가게를 키우러 갈 때 챙긴다
   */
  private finishDay(day: Day): void {
    const result = day.result();
    if (this.journey) {
      this.journey = recordShop(this.journey, result);
      journeyStore.keepEvening(this.journey, result.money);
    } else saveStore.save(recordDay(saveStore.data, this.dayNumber, result));
    this.scheduleResult(result);
  }

  private scheduleResult(result: DayResult): void {
    this.time.delayedCall(this.journey ? ALLEY_RESULT_DELAY_MS : RESULT_DELAY_MS, () =>
      goToResult(this, this.dayNumber, result, this.journey),
    );
  }
}

/** 문을 연 순간 음악을 틀고, 바빠지면 빨라진다. 매 프레임 불러도 곡이 처음으로 돌아가지 않는다 */
function updateMusic(day: Day): void {
  if (day.phase === 'closed') gameAudio.stopMusic(CLOSING_FADE_SEC);
  else gameAudio.playMusic(SHOP_DAY, shopBpm(day));
}

function shopBpm(day: Day): number {
  if (day.isClosingSoon) return SHOP_DAY_CLOSING_BPM;
  return day.isRushHour ? SHOP_DAY_RUSH_BPM : SHOP_DAY.bpm;
}
