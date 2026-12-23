import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { GAME_WIDTH } from '../config';
import { isDayOpen, type SaveData } from '../core/save';
import { MAX_STARS } from '../core/scoring';
import { isStoryNew } from '../core/story';
import { DAYS } from '../data/days';
import { MENU } from '../data/music/menu';
import { STORY_IDS } from '../data/story';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { MENU_BUTTON, TextButton, addButtonRow } from '../ui/TextButton';
import { CORNER_BUTTON } from '../ui/cornerButton';
import { addHitZone } from '../ui/hitZone';
import { addMenuHeader } from '../ui/menuHeader';
import { centeredRowLeft, rectCenterX, type Rect } from '../ui/rect';
import { drawHighlight, drawPanel } from '../ui/shapes';
import { addStarRow } from '../ui/starRow';
import { DISABLED_ALPHA, TEXT_COLORS } from '../ui/theme';
import { withClick } from '../ui/withClick';
import { goToGame, goToShop, goToShopName, goToStoryList, goToTitle } from './navigation';
import { addSoundButton } from './soundButton';
import { addStorageNotice } from './storageNotice';

// 날짜 고르기 화면 배치 (640×360). 한 줄이 한 주
const DAYS_PER_WEEK = 5;
const CARD = { top: 58, width: 96, height: 60, gap: 12 } as const;
/** 카드 안에서 날짜와 별(또는 '잠김')의 높이 */
const CARD_DAY_Y = 12;
const CARD_STARS_Y = 34;
const CARD_LOCKED_Y = 32;
/** 주차 이름은 카드 줄 왼쪽에 둔다 */
const WEEK_LABEL_GAP = 10;
const BUTTONS = { ...MENU_BUTTON, top: 284 } as const;
/** 천장 띠 왼쪽 끝. 오른쪽 끝의 스피커 버튼과 높이를 맞춘다 */
const RENAME_BUTTON: Rect = { ...CORNER_BUTTON, left: 8, width: 112 };
/** 천장 띠 높이까지 넓게 눌리게 한다. 아래 날짜 카드와는 겹치지 않는다 */
const RENAME_HIT_PADDING = { horizontal: 8, vertical: 10 } as const;

export class DaySelectScene extends Phaser.Scene {
  constructor() {
    super('DaySelect');
  }

  create(): void {
    const save = saveStore.data;
    gameAudio.playMusic(MENU);
    addMenuHeader(this, '날짜 고르기', save.coins);
    addSoundButton(this);

    const g = this.add.graphics();
    for (const { day } of DAYS) this.addDayCard(g, save, day);
    this.addWeekLabels();

    const latest = save.unlockedDay;
    const hasNewStory = STORY_IDS.some((id) => isStoryNew(save, id));
    addButtonRow(this, BUTTONS, [
      { label: '타이틀로', onPress: () => goToTitle(this) },
      { label: hasNewStory ? '이야기 NEW' : '이야기', onPress: () => goToStoryList(this) },
      { label: '상점', onPress: () => goToShop(this, latest) },
      { label: `${latest}일차 시작`, onPress: () => goToGame(this, latest), isPrimary: true },
    ]);
    this.add.existing(
      new TextButton(this, {
        rect: RENAME_BUTTON,
        label: '가게 이름 바꾸기',
        onPress: () => goToShopName(this, { isNewGame: false }),
        hitPadding: RENAME_HIT_PADDING,
      }),
    );
    addStorageNotice(this);
  }

  private addDayCard(g: Phaser.GameObjects.Graphics, save: SaveData, day: number): void {
    const rect = cardRect(day);
    const centerX = rectCenterX(rect);
    const isOpen = isDayOpen(save, day);

    drawPanel(g, rect, isOpen ? 'button' : 'disabledCard');
    // 다음에 할 날을 한눈에 찾게 테두리를 두껍게 그린다
    if (day === save.unlockedDay) drawHighlight(g, rect);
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
    const starRow = { centerX, top: rect.top + CARD_STARS_Y, size: 'small' } as const;
    addStarRow(this, starRow, save.stars[day] ?? 0, MAX_STARS);
    addHitZone(
      this,
      rect,
      withClick(() => goToGame(this, day)),
    );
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
