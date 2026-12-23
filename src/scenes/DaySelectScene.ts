import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import type { SaveData } from '../core/save';
import { MAX_STARS } from '../core/scoring';
import { DAYS } from '../data/days';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { MENU_BUTTON, addButtonRow } from '../ui/TextButton';
import { addHitZone } from '../ui/hitZone';
import { centeredRowLeft, expandRect, rectCenterX, type Rect } from '../ui/rect';
import { drawPanel, drawStarRow, frameRect } from '../ui/shapes';
import { DISABLED_ALPHA, TEXT_COLORS, UI_COLORS } from '../ui/theme';
import { goToGame, goToShop, goToTitle } from './navigation';

// 날짜 고르기 화면 배치 (640×360). 한 줄이 한 주. 임시 그림이라 M5에서 다시 맞춘다
const MARGIN_X = 12;
const TITLE_Y = 12;
const COINS_Y = 18;
const DAYS_PER_WEEK = 5;
const CARD = { top: 52, width: 96, height: 60, gap: 12 } as const;
/** 카드 안에서 날짜와 별(또는 '잠김')의 높이 */
const CARD_DAY_Y = 12;
const CARD_STARS = { y: 34, gap: 4, scale: 1 } as const;
const CARD_LOCKED_Y = 32;
/** 주차 이름은 카드 줄 왼쪽에 둔다 */
const WEEK_LABEL_GAP = 10;
const BUTTONS = { ...MENU_BUTTON, top: 288 } as const;
const NOTICE_Y = 332;

export class DaySelectScene extends Phaser.Scene {
  constructor() {
    super('DaySelect');
  }

  create(): void {
    const save = saveStore.load();
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    addPixelText(this, {
      x: GAME_WIDTH / 2,
      y: TITLE_Y,
      text: '날짜 고르기',
      color: TEXT_COLORS.money,
      scale: 2,
      align: 'center',
    });
    addPixelText(this, {
      x: GAME_WIDTH - MARGIN_X,
      y: COINS_Y,
      text: `모은 돈 ${save.coins}`,
      color: TEXT_COLORS.earned,
      align: 'right',
    });

    const g = this.add.graphics();
    for (const { day } of DAYS) this.addDayCard(g, save, day);
    this.addWeekLabels();

    const latest = save.unlockedDay;
    addButtonRow(this, BUTTONS, [
      { label: '타이틀로', onPress: () => goToTitle(this) },
      { label: '상점', onPress: () => goToShop(this, latest) },
      { label: `${latest}일차 시작`, onPress: () => goToGame(this, latest) },
    ]);
    this.input.keyboard?.once('keydown-ENTER', () => goToGame(this, latest));

    if (!saveStore.isPersistent) {
      addPixelText(this, {
        x: GAME_WIDTH / 2,
        y: NOTICE_Y,
        text: '이 브라우저에는 저장할 수 없어요. 창을 닫으면 기록이 사라져요',
        color: TEXT_COLORS.angry,
        align: 'center',
      });
    }
  }

  private addDayCard(g: Phaser.GameObjects.Graphics, save: SaveData, day: number): void {
    const rect = cardRect(day);
    const centerX = rectCenterX(rect);
    const isOpen = day <= save.unlockedDay;

    drawPanel(g, rect, isOpen);
    // 다음에 할 날을 한눈에 찾게 테두리를 두껍게 그린다
    if (day === save.unlockedDay) {
      frameRect(g, rect, UI_COLORS.accent);
      frameRect(g, expandRect(rect, { horizontal: 1, vertical: 1 }), UI_COLORS.accent);
    }
    addPixelText(this, {
      x: centerX,
      y: rect.top + CARD_DAY_Y,
      text: `${day}일차`,
      color: TEXT_COLORS.normal,
      align: 'center',
    }).setAlpha(isOpen ? 1 : DISABLED_ALPHA);

    if (!isOpen) {
      addPixelText(this, {
        x: centerX,
        y: rect.top + CARD_LOCKED_Y,
        text: '잠김',
        color: TEXT_COLORS.normal,
        align: 'center',
      }).setAlpha(DISABLED_ALPHA);
      return;
    }
    const starRow = { ...CARD_STARS, centerX, top: rect.top + CARD_STARS.y };
    drawStarRow(g, starRow, save.stars[day] ?? 0, MAX_STARS);
    addHitZone(this, rect, () => goToGame(this, day));
  }

  private addWeekLabels(): void {
    const firstCard = cardRect(1);
    for (let week = 0; week < DAYS.length / DAYS_PER_WEEK; week++) {
      addPixelText(this, {
        x: firstCard.left - WEEK_LABEL_GAP,
        y: cardRect(week * DAYS_PER_WEEK + 1).top + CARD_DAY_Y,
        text: `${week + 1}주차`,
        color: TEXT_COLORS.normal,
        align: 'right',
      });
    }
  }
}

function cardRect(day: number): Rect {
  const index = day - 1;
  const column = index % DAYS_PER_WEEK;
  const row = Math.floor(index / DAYS_PER_WEEK);
  const rowLeft = centeredRowLeft(GAME_WIDTH / 2, DAYS_PER_WEEK, CARD.width, CARD.gap);
  return {
    left: rowLeft + column * (CARD.width + CARD.gap),
    top: CARD.top + row * (CARD.height + CARD.gap),
    width: CARD.width,
    height: CARD.height,
  };
}
