import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { parseDayResult, type DayResult } from '../core/day';
import { nextOpenDay } from '../core/save';
import { MAX_STARS, isCleared, type Stars } from '../core/scoring';
import { signName } from '../core/shopName';
import { newStoryAfter } from '../core/story';
import { isRecord } from '../core/validate';
import { LAST_DAY } from '../data/days';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { MENU_BUTTON, addButtonRow } from '../ui/TextButton';
import { drawStarRow } from '../ui/shapes';
import { TEXT_COLORS, UI_COLORS } from '../ui/theme';
import { goToDaySelect, goToGame, goToShop, goToStory, goToTitle, readDay } from './navigation';

// 정산 화면 배치 (640×360). 임시 그림이라 M5에서 다시 맞춘다
const TITLE_Y = 32;
const STARS_ROW = { centerX: GAME_WIDTH / 2, top: 76, gap: 12, scale: 3 } as const;
const MESSAGE_Y = 118;
const MONEY_Y = 140;
const COINS_Y = 170;
const GOALS_Y = 196;
const CUSTOMERS_Y = 212;
const BUTTONS = { ...MENU_BUTTON, top: 252 } as const;

const MESSAGES: Record<Stars, string> = {
  0: '목표를 못 채웠어요. 번 돈으로 상점에 가 볼까요?',
  1: '목표 달성!',
  2: '잘했어요!',
  3: 'PERFECT!',
};
const LAST_DAY_MESSAGE = `${LAST_DAY}일 영업을 모두 마쳤어요!`;

export class ResultScene extends Phaser.Scene {
  private finished: { readonly day: number; readonly result: DayResult } | null = null;

  constructor() {
    super('Result');
  }

  init(data: unknown): void {
    const day = readDay(data);
    const result = isRecord(data) ? parseDayResult(data.result) : null;
    this.finished = day !== null && result ? { day, result } : null;
  }

  create(): void {
    // 정산 결과 없이 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!this.finished) {
      goToTitle(this);
      return;
    }
    const { day, result } = this.finished;
    // 이번 결과는 GameScene이 문을 닫을 때 이미 저장했다
    const save = saveStore.data;

    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    const title = `${signName(save.shopName)} ${day}일차 영업 끝!`;
    this.addCenteredText(TITLE_Y, title, TEXT_COLORS.accent, 2);
    drawStarRow(this.add.graphics(), STARS_ROW, result.stars, MAX_STARS);
    const cleared = isCleared(result.stars);
    const message = MESSAGES[result.stars];
    this.addCenteredText(
      MESSAGE_Y,
      cleared && day === LAST_DAY ? `${message} ${LAST_DAY_MESSAGE}` : message,
      cleared ? TEXT_COLORS.normal : TEXT_COLORS.angry,
    );
    this.addCenteredText(MONEY_Y, `번 돈 ${result.money}`, TEXT_COLORS.earned, 2);
    this.addCenteredText(COINS_Y, `모은 돈 ${save.coins}`, TEXT_COLORS.normal);

    const [one, two, three] = result.goals;
    this.addCenteredText(GOALS_Y, `별 1개 ${one} · 2개 ${two} · 3개 ${three}`, TEXT_COLORS.normal);
    this.addCenteredText(
      CUSTOMERS_Y,
      `내준 손님 ${result.servedCount} · 놓친 손님 ${result.lostCount}`,
      TEXT_COLORS.normal,
    );

    // 이야기가 이어지는 날은 다른 버튼을 눌러 지나치지 않게 버튼을 하나만 둔다.
    // 다시 하기와 상점은 이야기가 끝나고 가는 날짜 고르기에서 할 수 있다
    const story = newStoryAfter(save, day, result.stars);
    if (story) {
      const watch = () => goToStory(this, story);
      addButtonRow(this, BUTTONS, [{ label: '이어서', onPress: watch }]);
      this.input.keyboard?.once('keydown-ENTER', watch);
      return;
    }

    const nextDay = nextOpenDay(save, day);
    const retry = () => goToGame(this, day);
    const goNext = nextDay === null ? null : () => goToGame(this, nextDay);
    addButtonRow(this, BUTTONS, [
      { label: '다시 하기', onPress: retry },
      { label: '상점', onPress: () => goToShop(this, nextDay ?? day) },
      // 다음 날이 안 열렸거나 마지막 날이면 대신 날짜 고르기로 보낸다
      goNext
        ? { label: '다음 날', onPress: goNext }
        : { label: '날짜 고르기', onPress: () => goToDaySelect(this) },
    ]);
    this.input.keyboard?.once('keydown-ENTER', goNext ?? retry);
  }

  private addCenteredText(y: number, text: string, color: string, scale = 1): void {
    addPixelText(this, { x: GAME_WIDTH / 2, y, text, color, scale, align: 'center' });
  }
}
