import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { MENU_BUTTON, addButtonRow } from '../ui/TextButton';
import { TEXT_COLORS } from '../ui/theme';
import { goToDaySelect, goToShopName, startNewGame } from './navigation';
import { addStorageNotice } from './storageNotice';

// 임시 색. M5에서 타이틀 그림을 만들 때 바꾼다
const BG_COLOR = '#ffd9e8';
const HINT_COLOR = '#8a5a6e';

const TITLE_Y = 122;
const HINT_Y = 214;
const MESSAGE_Y = 192;
const BUTTONS = { ...MENU_BUTTON, top: 216 } as const;

const BLINK_MS = 500;

export class TitleScene extends Phaser.Scene {
  /** 이어하기 메뉴와 '정말 지울까요?' 중 지금 떠 있는 것 */
  private menu: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('Title');
  }

  create(): void {
    this.menu = [];
    this.cameras.main.setBackgroundColor(BG_COLOR);
    addPixelText(this, {
      x: GAME_WIDTH / 2,
      y: TITLE_Y,
      text: '케이크타이쿤',
      color: TEXT_COLORS.accent,
      scale: 3,
      align: 'center',
    });

    addStorageNotice(this);
    if (saveStore.hasSave) {
      this.showMenu();
      this.onStartKey(() => this.resume());
    } else {
      this.showPressToStart();
    }
  }

  private showPressToStart(): void {
    const hint = this.addMessage(HINT_Y, '눌러서 시작', HINT_COLOR);
    // 옛날 게임처럼 부드럽게 사라지지 않고 딱딱 깜빡인다
    this.time.addEvent({
      delay: BLINK_MS,
      loop: true,
      callback: () => hint.setVisible(!hint.visible),
    });

    const start = () => startNewGame(this);
    this.input.once(Phaser.Input.Events.POINTER_DOWN, start);
    this.onStartKey(start);
  }

  private showMenu(): void {
    const { unlockedDay, coins } = saveStore.data;
    this.replaceMenu([
      this.addMessage(MESSAGE_Y, `${unlockedDay}일차 · 모은 돈 ${coins}`, HINT_COLOR),
      ...addButtonRow(this, BUTTONS, [
        { label: '이어하기', onPress: () => this.resume() },
        { label: '처음부터 하기', onPress: () => this.showEraseConfirm() },
      ]),
    ]);
  }

  /** '취소'를 '처음부터 하기'가 있던 자리에 둔다. 실수로 두 번 눌러도 기록이 지워지지 않는다 */
  private showEraseConfirm(): void {
    this.replaceMenu([
      this.addMessage(
        MESSAGE_Y,
        '지금까지 한 기록이 모두 사라져요. 처음부터 할까요?',
        TEXT_COLORS.angry,
      ),
      ...addButtonRow(this, BUTTONS, [
        { label: '지우고 시작', onPress: () => this.eraseAndStart() },
        { label: '취소', onPress: () => this.showMenu() },
      ]),
    ]);
  }

  /** 이름을 짓기 전에 창을 닫았거나 이름 짓기가 없던 때의 기록이면, 이름부터 짓고 이어서 한다 */
  private resume(): void {
    if (saveStore.data.shopName === null) goToShopName(this, { isNewGame: false });
    else goToDaySelect(this);
  }

  private eraseAndStart(): void {
    saveStore.clear();
    startNewGame(this);
  }

  private replaceMenu(menu: Phaser.GameObjects.GameObject[]): void {
    for (const part of this.menu) part.destroy();
    this.menu = menu;
  }

  private addMessage(y: number, text: string, color: string) {
    return addPixelText(this, { x: GAME_WIDTH / 2, y, text, color, align: 'center' });
  }

  private onStartKey(start: () => void): void {
    this.input.keyboard?.once('keydown-SPACE', start);
    this.input.keyboard?.once('keydown-ENTER', start);
  }
}
