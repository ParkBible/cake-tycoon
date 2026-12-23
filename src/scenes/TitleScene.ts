import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { GAME_WIDTH, STORY_STAGE_SCALE } from '../config';
import { TITLE } from '../data/music/title';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { addButtonRow } from '../ui/TextButton';
import { MENU_BUTTON } from '../ui/menuButtons';
import { addPressAnywhere } from '../ui/pressAnywhere';
import { drawPanel } from '../ui/shapes';
import { SPRITE_KEYS } from '../ui/sprites';
import { centeredTextY } from '../ui/textLayout';
import { TEXT_COLORS } from '../ui/theme';
import { withClick } from '../ui/withClick';
import { goToDaySelect, goToShopName, startNewGame } from './navigation';
import { addSoundButton } from './soundButton';
import { addStorageNotice } from './storageNotice';

// 타이틀 배치 (640×360). 배경·로고·사람은 이야기 장면처럼 STORY_STAGE_SCALE배로 키운다
const LOGO = { centerX: GAME_WIDTH / 2, top: 10 } as const;
const PEOPLE = { minguX: 104, saemiX: GAME_WIDTH - 104, bottom: 260 } as const;
/** 버튼 위에 안내를 적는 카드. 풀밭과 길에 걸쳐 있어서 바탕을 깔아야 글자가 읽힌다. 폭은 글자에 맞춘다 */
const MESSAGE = { top: 257, height: 21, paddingX: 12 } as const;
const HINT = { y: 288, scale: 2 } as const;
const BUTTONS = { ...MENU_BUTTON, top: 284 } as const;

const BLINK_MS = 500;

export class TitleScene extends Phaser.Scene {
  /** 메뉴와 '정말 지울까요?' 중 지금 떠 있는 것 */
  private menu: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('Title');
  }

  create(): void {
    this.menu = [];
    this.addStage();
    addStorageNotice(this);
    // 한 번 누르기 전에는 소리가 안 나서 곡이 기다린다. 그래서 메뉴보다 먼저 아무 데나 누르게 한다
    gameAudio.playMusic(TITLE);
    if (gameAudio.isUnlocked) this.showMenu();
    else this.showPressToStart();
    addSoundButton(this);
  }

  private addStage(): void {
    this.addPicture(SPRITE_KEYS.titleBackdrop, 0, 0).setOrigin(0);
    this.addPicture(SPRITE_KEYS.titleLogo, LOGO.centerX, LOGO.top).setOrigin(0.5, 0);
    const { minguX, saemiX, bottom } = PEOPLE;
    this.addPicture(SPRITE_KEYS.mingu('stand'), minguX, bottom).setOrigin(0.5, 1);
    this.addPicture(SPRITE_KEYS.saemi('laugh'), saemiX, bottom).setOrigin(0.5, 1);
  }

  private addPicture(key: string, x: number, y: number): Phaser.GameObjects.Image {
    return this.add.image(x, y, key).setScale(STORY_STAGE_SCALE);
  }

  private showPressToStart(): void {
    const hint = addPixelText(this, {
      x: GAME_WIDTH / 2,
      y: HINT.y,
      text: '눌러서 시작',
      color: TEXT_COLORS.accent,
      scale: HINT.scale,
      align: 'center',
    });
    // 옛날 게임처럼 부드럽게 사라지지 않고 딱딱 깜빡인다
    const blink = this.time.addEvent({
      delay: BLINK_MS,
      loop: true,
      callback: () => hint.setVisible(!hint.visible),
    });

    const stopWaiting = addPressAnywhere(
      this,
      withClick(() => {
        stopWaiting();
        blink.remove();
        hint.destroy();
        this.showMenu();
      }),
    );
  }

  private showMenu(): void {
    if (!saveStore.hasSave) {
      const start = { label: '시작하기', onPress: () => startNewGame(this), isPrimary: true };
      this.replaceMenu(addButtonRow(this, BUTTONS, [start]));
      return;
    }
    const { unlockedDay, coins } = saveStore.data;
    this.replaceMenu([
      ...this.addMessage(`${unlockedDay}일차 · 모은 돈 ${coins}`, TEXT_COLORS.normal),
      ...addButtonRow(this, BUTTONS, [
        { label: '이어하기', onPress: () => this.resume(), isPrimary: true },
        { label: '처음부터 하기', onPress: () => this.showEraseConfirm() },
      ]),
    ]);
  }

  /** '취소'를 '처음부터 하기'가 있던 자리에 두고 엔터에도 묶는다. 실수로 두 번 눌러도 기록이 지워지지 않는다 */
  private showEraseConfirm(): void {
    this.replaceMenu([
      ...this.addMessage('지금까지 한 기록이 모두 사라져요. 처음부터 할까요?', TEXT_COLORS.angry),
      ...addButtonRow(this, BUTTONS, [
        { label: '지우고 시작', onPress: () => this.eraseAndStart() },
        { label: '취소', onPress: () => this.showMenu(), isPrimary: true },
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

  private addMessage(text: string, color: string): Phaser.GameObjects.GameObject[] {
    const { top, height, paddingX } = MESSAGE;
    const card = this.add.graphics();
    const y = centeredTextY(top, height);
    const label = addPixelText(this, { x: GAME_WIDTH / 2, y, text, color, align: 'center' });
    const width = label.width + paddingX * 2;
    const left = Math.round(GAME_WIDTH / 2 - width / 2);
    drawPanel(card, { left, top, width, height }, 'card');
    return [card, label];
  }
}
