import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import type { ScreenShape } from '../config';
import { addCoins, buyUpgrade, canBuyUpgrade, nextUpgradeStep } from '../core/economy';
import { shopLine } from '../core/guide';
import { MENU } from '../data/music/menu';
import { UPGRADES, UPGRADE_IDS, type UpgradeId } from '../data/upgrades';
import { attachShopDebug } from '../debug/shopDebug';
import { isDebugMode } from '../debug/urlOptions';
import { saveStore } from '../storage/saveStore';
import { addPixelText, type PixelText } from '../ui/PixelText';
import { SaemiBubble } from '../ui/SaemiBubble';
import { TextButton } from '../ui/TextButton';
import { addHitZone } from '../ui/hitZone';
import { addMenuButtons } from '../ui/menuButtons';
import { addMenuHeader } from '../ui/menuHeader';
import type { Rect } from '../ui/rect';
import { screenShapeOf } from '../ui/screen';
import { drawHighlight, drawPanel } from '../ui/shapes';
import { TEXT_COLORS } from '../ui/theme';
import { withClick } from '../ui/withClick';
import {
  goToDaySelect,
  goToGame,
  readDay,
  readUpgrade,
  type ResumableScene,
  type ShopRequest,
} from './navigation';
import { addSoundButton } from './soundButton';

interface Layout {
  /** 업그레이드 목록 */
  readonly row: Rect & { readonly gap: number };
  /** 새미가 설명하는 말풍선. 얼굴은 그 위로 올라온다 (ui/SaemiBubble.ts) */
  readonly bubble: Rect;
}

const LAYOUTS: Readonly<Record<ScreenShape, Layout>> = {
  // 말풍선은 목록 오른쪽, 얼굴이 목록 가운데쯤에 오는 높이에 둔다
  wide: {
    row: { left: 24, top: 52, width: 384, height: 42, gap: 4 },
    bubble: { left: 420, top: 124, width: 196, height: 112 },
  },
  // 말풍선은 목록 아래에 둔다
  tall: {
    row: { left: 12, top: 92, width: 336, height: 52, gap: 6 },
    bubble: { left: 12, top: 430, width: 336, height: 84 },
  },
};
const ROW_TEXT = { x: 12, lineStep: 17, blockHeight: 30 } as const;
/** 몇 단계까지 샀는지 (1/2). 줄 오른쪽 끝에서 잰다 */
const ROW_LEVEL_RIGHT = 140;
const BUY = { width: 88, height: 28, right: 8 } as const;
/** 줄 사이 틈까지 합쳐 위아래로 넓힌다. 이웃 줄의 버튼과는 겹치지 않는다 */
const BUY_HIT_PADDING = { horizontal: 8, vertical: 8 } as const;

interface UpgradeRow {
  readonly id: UpgradeId;
  readonly rect: Rect;
  readonly name: PixelText;
  readonly description: PixelText;
  readonly level: PixelText;
  readonly buy: TextButton;
}

interface RowHandlers {
  onSelect(): void;
  /** 못 사는 버튼을 눌러도 부른다 */
  onBuy(): void;
}

export class ShopScene extends Phaser.Scene implements ResumableScene {
  /** 상점에서 나와 바로 시작할 날 */
  private startDay = 1;
  /** 새미가 설명하고 있는 업그레이드. 아직 아무것도 안 눌렀으면 null */
  private selected: UpgradeId | null = null;
  private layout: Layout = LAYOUTS.wide;

  constructor() {
    super('Shop');
  }

  init(data: unknown): void {
    this.startDay = readDay(data) ?? saveStore.data.unlockedDay;
    this.selected = readUpgrade(data);
  }

  resumeData(): ShopRequest {
    return { day: this.startDay, upgrade: this.selected };
  }

  create(): void {
    this.layout = LAYOUTS[screenShapeOf(this)];
    gameAudio.playMusic(MENU);
    const header = addMenuHeader(this, '상점', saveStore.data.coins);
    addSoundButton(this);

    const refresh = () => {
      header.setCoins(saveStore.data.coins);
      selection.clear();
      for (const row of rows) {
        refreshRow(row);
        if (row.id === this.selected) drawHighlight(selection, row.rect);
      }
      bubble.say(shopLine(saveStore.data, this.selected));
    };
    const g = this.add.graphics();
    const rows = UPGRADE_IDS.map((id, index) => {
      const select = () => {
        this.selected = id;
        refresh();
      };
      return this.addRow(g, id, index, {
        onSelect: withClick(select),
        onBuy: () => {
          const bought = buyUpgrade(saveStore.data, id);
          if (bought) saveStore.save(bought);
          // 못 사도 새미가 까닭을 말해 주니 눌린 소리는 낸다
          gameAudio.playSfx(bought ? 'coin' : 'click');
          select();
        },
      });
    });
    const selection = this.add.graphics();
    const bubble = this.add.existing(new SaemiBubble(this, this.layout.bubble));
    refresh();

    addMenuButtons(this, [
      { label: '날짜 고르기', onPress: () => goToDaySelect(this) },
      {
        label: `${this.startDay}일차 시작`,
        onPress: () => goToGame(this, this.startDay),
        isPrimary: true,
      },
    ]);

    if (isDebugMode()) {
      attachShopDebug(this, (amount) => {
        saveStore.save(addCoins(saveStore.data, amount));
        refresh();
      });
    }
  }

  private addRow(
    g: Phaser.GameObjects.Graphics,
    id: UpgradeId,
    index: number,
    { onSelect, onBuy }: RowHandlers,
  ): UpgradeRow {
    const rect = this.rowRect(index);
    drawPanel(g, rect, 'card');
    // 사기 버튼이 위에 오도록 줄 전체를 덮는 이 영역을 먼저 만든다
    addHitZone(this, rect, onSelect);
    const addText = (x: number, y: number, color: string) =>
      addPixelText(this, { x: rect.left + x, y: rect.top + y, text: '', color });

    const buyRect: Rect = {
      left: rect.left + rect.width - BUY.right - BUY.width,
      top: rect.top + (rect.height - BUY.height) / 2,
      width: BUY.width,
      height: BUY.height,
    };
    const nameY = (rect.height - ROW_TEXT.blockHeight) / 2;
    return {
      id,
      rect,
      name: addText(ROW_TEXT.x, nameY, TEXT_COLORS.accent),
      description: addText(ROW_TEXT.x, nameY + ROW_TEXT.lineStep, TEXT_COLORS.normal),
      level: addText(rect.width - ROW_LEVEL_RIGHT, nameY, TEXT_COLORS.normal),
      buy: this.add.existing(
        new TextButton(this, {
          rect: buyRect,
          label: '',
          onPress: onBuy,
          hitPadding: BUY_HIT_PADDING,
          isSilent: true,
        }),
      ),
    };
  }

  private rowRect(index: number): Rect {
    const { left, top, width, height, gap } = this.layout.row;
    return { left, top: top + index * (height + gap), width, height };
  }
}

/** 다음에 살 단계를 보여 준다. 다 샀으면 마지막으로 산 단계를 그대로 둔다 */
function refreshRow({ id, name, description, level, buy }: UpgradeRow): void {
  const wallet = saveStore.data;
  const steps = UPGRADES[id];
  const next = nextUpgradeStep(id, wallet.upgrades);
  const shown = next ?? steps.at(-1);
  name.setText(shown?.name ?? '');
  description.setText(shown?.description ?? '');
  level.setText(`${wallet.upgrades[id]}/${steps.length}`);
  buy.setLabel(next ? `사기 ${next.cost}` : '완료');
  buy.setDimmed(!canBuyUpgrade(wallet, id));
}
