import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { addCoins, buyUpgrade, canBuyUpgrade, nextUpgradeStep } from '../core/economy';
import { shopLine } from '../core/guide';
import { MENU } from '../data/music/menu';
import { UPGRADES, UPGRADE_IDS, type UpgradeId } from '../data/upgrades';
import { attachShopDebug } from '../debug/shopDebug';
import { isDebugMode } from '../debug/urlOptions';
import { saveStore } from '../storage/saveStore';
import { addPixelText, type PixelText } from '../ui/PixelText';
import { SaemiBubble } from '../ui/SaemiBubble';
import { MENU_BUTTON, TextButton, addButtonRow } from '../ui/TextButton';
import { addHitZone } from '../ui/hitZone';
import { addMenuHeader } from '../ui/menuHeader';
import type { Rect } from '../ui/rect';
import { drawHighlight, drawPanel } from '../ui/shapes';
import { TEXT_COLORS } from '../ui/theme';
import { withClick } from '../ui/withClick';
import { goToDaySelect, goToGame, readDay } from './navigation';
import { addSoundButton } from './soundButton';

// 상점 화면 배치 (640×360)
const ROW = { left: 24, top: 56, width: 384, height: 42, gap: 4 } as const;
const ROW_TEXT = { x: 12, nameY: 6, descriptionY: 23 } as const;
/** 몇 단계까지 샀는지 (1/2) */
const ROW_LEVEL_X = 244;
const BUY = { width: 88, height: 28, right: 8 } as const;
/** 줄 사이 틈까지 합쳐 위아래로 넓힌다. 이웃 줄의 버튼과는 겹치지 않는다 */
const BUY_HIT_PADDING = { horizontal: 8, vertical: 8 } as const;
/** 새미가 설명하는 말풍선. 얼굴이 위로 올라와서 목록 가운데쯤에 온다 */
const BUBBLE: Rect = { left: 420, top: 124, width: 196, height: 112 };
const BUTTONS = { ...MENU_BUTTON, top: 294 } as const;

interface UpgradeRow {
  readonly id: UpgradeId;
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

export class ShopScene extends Phaser.Scene {
  /** 상점에서 나와 바로 시작할 날 */
  private startDay = 1;
  /** 새미가 설명하고 있는 업그레이드. 아직 아무것도 안 눌렀으면 null */
  private selected: UpgradeId | null = null;

  constructor() {
    super('Shop');
  }

  init(data: unknown): void {
    this.startDay = readDay(data) ?? saveStore.data.unlockedDay;
    this.selected = null;
  }

  create(): void {
    gameAudio.playMusic(MENU);
    const header = addMenuHeader(this, '상점', saveStore.data.coins);
    addSoundButton(this);

    const refresh = () => {
      header.setCoins(saveStore.data.coins);
      for (const row of rows) refreshRow(row);
      bubble.say(shopLine(saveStore.data, this.selected));
    };
    const g = this.add.graphics();
    const rows = UPGRADE_IDS.map((id, index) => {
      const select = () => {
        this.selected = id;
        drawSelection(selection, index);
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
    const bubble = this.add.existing(new SaemiBubble(this, BUBBLE));
    refresh();

    addButtonRow(this, BUTTONS, [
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
    const rect = rowRect(index);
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
    return {
      id,
      name: addText(ROW_TEXT.x, ROW_TEXT.nameY, TEXT_COLORS.accent),
      description: addText(ROW_TEXT.x, ROW_TEXT.descriptionY, TEXT_COLORS.normal),
      level: addText(ROW_LEVEL_X, ROW_TEXT.nameY, TEXT_COLORS.normal),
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
}

function rowRect(index: number): Rect {
  return { ...ROW, top: ROW.top + index * (ROW.height + ROW.gap) };
}

/** 새미가 설명하고 있는 줄에 테두리를 두른다 */
function drawSelection(g: Phaser.GameObjects.Graphics, index: number): void {
  g.clear();
  drawHighlight(g, rowRect(index));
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
