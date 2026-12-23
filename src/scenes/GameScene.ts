import Phaser from 'phaser';
import { Day } from '../core/day';
import { dayConfigFor } from '../core/economy';
import { openingLines } from '../core/guide';
import { createRng } from '../core/rng';
import { recordDay } from '../core/save';
import { signName } from '../core/shopName';
import { isTimeStopped, tutorialFor, tutorialStep } from '../core/tutorial';
import { DAYS } from '../data/days';
import { SPEAKER_NAMES } from '../data/story';
import { attachGameDebug } from '../debug/gameDebug';
import { isDebugMode, readSeed } from '../debug/urlOptions';
import { saveStore } from '../storage/saveStore';
import { Talk } from '../ui/Talk';
import { SPRITE_KEYS } from '../ui/sprites';
import { KitchenView } from './game/KitchenView';
import { TutorialView } from './game/TutorialView';
import { OPENING_TALK_TOP } from './game/layout';
import { goToDaySelect, goToResult, readDay, readIsRestart, restartGame } from './navigation';

/** 문을 닫고 정산 화면으로 넘어가기 전에 마지막 연출을 보여 주는 시간 */
const RESULT_DELAY_MS = 1200;

interface Session {
  readonly day: Day;
  readonly view: KitchenView;
  /** 새미가 짚어 주지 않는 날은 null */
  readonly tutorial: TutorialView | null;
  /** 문 열기 전에 새미가 하는 말. 다 듣고 나면 null이 되고 장사를 시작한다 */
  talk: Talk | null;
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
    const talkLines = opening.map((text) => ({ name: SPEAKER_NAMES.saemi, face, text }));
    const talk = talkLines.length > 0 ? new Talk(this, talkLines, OPENING_TALK_TOP) : null;
    this.session = { day, view, tutorial, talk };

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
    // 새미의 말이 끝나야 하루를 시작한다
    if (this.session.talk) this.updateTalk(this.session, this.session.talk, deltaMs);
    else this.updateDay(this.session, deltaMs);
  }

  private updateTalk(session: Session, talk: Talk, deltaMs: number): void {
    talk.update(deltaMs);
    session.view.render([]);
    session.tutorial?.render(null);
    if (!talk.isFinished) return;
    talk.destroy();
    session.talk = null;
  }

  private updateDay({ day, view, tutorial }: Session, deltaMs: number): void {
    const step = tutorial && tutorialStep(day, view.selectedPlate);
    if (!isTimeStopped(day, step)) day.update(deltaMs * this.speed);

    const events = day.drainEvents();
    view.render(events);
    tutorial?.render(step);
    if (events.some((event) => event.type === 'closed')) this.finishDay(day);
  }

  /** 정산 화면을 다시 열어도 돈이 두 번 들어오지 않게, 저장은 문을 닫는 순간 한 번만 한다 */
  private finishDay(day: Day): void {
    const result = day.result();
    saveStore.save(recordDay(saveStore.data, this.dayNumber, result));
    this.time.delayedCall(RESULT_DELAY_MS, () => goToResult(this, this.dayNumber, result));
  }
}
