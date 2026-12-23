import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import type { ScreenShape } from '../config';
import { isDayOpen, type SaveData } from '../core/save';
import { MAX_STARS } from '../core/scoring';
import { isStoryNew } from '../core/story';
import { DAYS } from '../data/days';
import { MENU } from '../data/music/menu';
import { STORY_IDS } from '../data/story';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { TextButton } from '../ui/TextButton';
import { addHitZone } from '../ui/hitZone';
import { addMenuButtons } from '../ui/menuButtons';
import { addMenuHeader } from '../ui/menuHeader';
import { centeredRowLeft, rectCenterX, type Rect } from '../ui/rect';
import { screenShapeOf, screenSizeOf } from '../ui/screen';
import { drawHighlight, drawPanel } from '../ui/shapes';
import { addStarRow } from '../ui/starRow';
import { DISABLED_ALPHA, TEXT_COLORS } from '../ui/theme';
import { withClick } from '../ui/withClick';
import { goToGame, goToShop, goToShopName, goToStoryList, goToTitle } from './navigation';
import { addSoundButton } from './soundButton';
import { addStorageNotice } from './storageNotice';

// 날짜 고르기 화면 배치. 한 줄이 한 주
const DAYS_PER_WEEK = 5;

interface Layout {
  readonly card: {
    readonly firstTop: number;
    readonly width: number;
    readonly height: number;
    readonly gap: number;
    /** 카드 줄의 위쪽 끝에서 다음 주 줄의 위쪽 끝까지 */
    readonly weekStep: number;
    /** 카드 안에서 날짜와 별(또는 '잠김')의 높이 */
    readonly dayY: number;
    readonly starsY: number;
    readonly lockedY: number;
  };
  /** 주차 이름. 줄의 왼쪽 위 귀퉁이에서 얼마나 떨어지는지 */
  readonly weekLabel: { readonly x: number; readonly y: number; readonly align: 'left' | 'right' };
  /** 천장 띠에서 모은 돈과 같은 줄에 놓는다 */
  readonly renameTop: number;
}

const LAYOUTS: Readonly<Record<ScreenShape, Layout>> = {
  // 주차 이름은 카드 줄 왼쪽에 둔다
  wide: {
    card: {
      firstTop: 58,
      width: 96,
      height: 60,
      gap: 12,
      weekStep: 72,
      dayY: 12,
      starsY: 34,
      lockedY: 32,
    },
    weekLabel: { x: -10, y: 12, align: 'right' },
    renameTop: 6,
  },
  // 카드가 폭을 다 써서 주차 이름은 줄 위에 둔다
  tall: {
    card: {
      firstTop: 116,
      width: 60,
      height: 84,
      gap: 8,
      weekStep: 124,
      dayY: 20,
      starsY: 48,
      lockedY: 46,
    },
    weekLabel: { x: 2, y: -20, align: 'left' },
    renameTop: 40,
  },
};
const RENAME_BUTTON = { left: 8, width: 112, height: 24 } as const;
/** 천장 띠 높이까지 넓게 눌리게 한다. 아래 날짜 카드와는 겹치지 않는다 */
const RENAME_HIT_PADDING = { horizontal: 8, vertical: 10 } as const;

export class DaySelectScene extends Phaser.Scene {
  private layout: Layout = LAYOUTS.wide;

  constructor() {
    super('DaySelect');
  }

  create(): void {
    this.layout = LAYOUTS[screenShapeOf(this)];
    const save = saveStore.data;
    gameAudio.playMusic(MENU);
    addMenuHeader(this, '날짜 고르기', save.coins);
    addSoundButton(this);

    const g = this.add.graphics();
    for (const { day } of DAYS) this.addDayCard(g, save, day);
    this.addWeekLabels();

    const latest = save.unlockedDay;
    const hasNewStory = STORY_IDS.some((id) => isStoryNew(save, id));
    addMenuButtons(this, [
      { label: '타이틀로', onPress: () => goToTitle(this) },
      { label: hasNewStory ? '이야기 NEW' : '이야기', onPress: () => goToStoryList(this) },
      { label: '상점', onPress: () => goToShop(this, latest) },
      { label: `${latest}일차 시작`, onPress: () => goToGame(this, latest), isPrimary: true },
    ]);
    this.add.existing(
      new TextButton(this, {
        rect: { ...RENAME_BUTTON, top: this.layout.renameTop },
        label: '가게 이름 바꾸기',
        onPress: () => goToShopName(this, { isNewGame: false }),
        hitPadding: RENAME_HIT_PADDING,
      }),
    );
    addStorageNotice(this);
  }

  private addDayCard(g: Phaser.GameObjects.Graphics, save: SaveData, day: number): void {
    const { dayY, starsY, lockedY } = this.layout.card;
    const rect = this.cardRect(day);
    const centerX = rectCenterX(rect);
    const isOpen = isDayOpen(save, day);

    drawPanel(g, rect, isOpen ? 'button' : 'disabledCard');
    // 다음에 할 날을 한눈에 찾게 테두리를 두껍게 그린다
    if (day === save.unlockedDay) drawHighlight(g, rect);
    addPixelText(this, {
      x: centerX,
      y: rect.top + dayY,
      text: `${day}일차`,
      color: TEXT_COLORS.normal,
      align: 'center',
    }).setAlpha(isOpen ? 1 : DISABLED_ALPHA);

    if (!isOpen) {
      addPixelText(this, {
        x: centerX,
        y: rect.top + lockedY,
        text: '잠김',
        color: TEXT_COLORS.normal,
        align: 'center',
      }).setAlpha(DISABLED_ALPHA);
      return;
    }
    const starRow = { centerX, top: rect.top + starsY, size: 'small' } as const;
    addStarRow(this, starRow, save.stars[day] ?? 0, MAX_STARS);
    addHitZone(
      this,
      rect,
      withClick(() => goToGame(this, day)),
    );
  }

  private addWeekLabels(): void {
    const { x, y, align } = this.layout.weekLabel;
    for (let week = 0; week < DAYS.length / DAYS_PER_WEEK; week++) {
      const firstCard = this.cardRect(week * DAYS_PER_WEEK + 1);
      addPixelText(this, {
        x: firstCard.left + x,
        y: firstCard.top + y,
        text: `${week + 1}주차`,
        color: TEXT_COLORS.normal,
        align,
      });
    }
  }

  private cardRect(day: number): Rect {
    const { firstTop, width, height, gap, weekStep } = this.layout.card;
    const index = day - 1;
    const column = index % DAYS_PER_WEEK;
    const week = Math.floor(index / DAYS_PER_WEEK);
    const rowLeft = centeredRowLeft(screenSizeOf(this).width / 2, DAYS_PER_WEEK, width, gap);
    return {
      left: rowLeft + column * (width + gap),
      top: firstTop + week * weekStep,
      width,
      height,
    };
  }
}
