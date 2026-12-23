import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { parseDayResult, type DayResult } from '../core/day';
import { MAX_STARS, type Stars } from '../core/scoring';
import { addPixelText } from '../ui/PixelText';
import { MENU_BUTTON, addButtonRow } from '../ui/TextButton';
import { drawStarRow } from '../ui/shapes';
import { TEXT_COLORS, UI_COLORS } from '../ui/theme';

// 정산 화면 배치 (640×360). 임시 그림이라 M5에서 다시 맞춘다
const TITLE_Y = 32;
const STARS_ROW = { centerX: GAME_WIDTH / 2, top: 76, gap: 12, scale: 3 } as const;
const MESSAGE_Y = 118;
const MONEY_Y = 140;
const GOALS_Y = 180;
const CUSTOMERS_Y = 198;
const BUTTONS = { ...MENU_BUTTON, top: 252 } as const;

const MESSAGES: Record<Stars, string> = {
  0: '목표를 못 채웠어요',
  1: '목표 달성!',
  2: '잘했어요!',
  3: 'PERFECT!',
};

export class ResultScene extends Phaser.Scene {
  private result: DayResult | null = null;

  constructor() {
    super('Result');
  }

  init(data: unknown): void {
    this.result = parseDayResult(data);
  }

  create(): void {
    const result = this.result;
    // 정산 결과 없이 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!result) {
      this.scene.start('Title');
      return;
    }

    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    const g = this.add.graphics();

    this.addCenteredText(TITLE_Y, '영업 끝!', TEXT_COLORS.money, 2);
    drawStarRow(g, STARS_ROW, result.stars, MAX_STARS);
    const messageColor = result.stars === 0 ? TEXT_COLORS.angry : TEXT_COLORS.normal;
    this.addCenteredText(MESSAGE_Y, MESSAGES[result.stars], messageColor);
    this.addCenteredText(MONEY_Y, `번 돈 ${result.money}`, TEXT_COLORS.earned, 2);

    const [one, two, three] = result.goals;
    this.addCenteredText(GOALS_Y, `별 1개 ${one} · 2개 ${two} · 3개 ${three}`, TEXT_COLORS.normal);
    this.addCenteredText(
      CUSTOMERS_Y,
      `내준 손님 ${result.servedCount} · 놓친 손님 ${result.lostCount}`,
      TEXT_COLORS.normal,
    );

    // M3에서 날짜 선택 화면이 생기면 '타이틀로' 대신 '다음 날'로 바뀐다
    addButtonRow(this, BUTTONS, [
      { label: '다시 하기', onPress: () => this.scene.start('Game') },
      { label: '타이틀로', onPress: () => this.scene.start('Title') },
    ]);
    this.input.keyboard?.once('keydown-ENTER', () => this.scene.start('Game'));
  }

  private addCenteredText(y: number, text: string, color: string, scale = 1): void {
    addPixelText(this, { x: GAME_WIDTH / 2, y, text, color, scale, align: 'center' });
  }
}
