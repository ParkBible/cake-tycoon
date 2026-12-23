import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { STORY_STAGE_HEADROOM, STORY_STAGE_SCALE, type ScreenShape } from '../config';
import { TITLE } from '../data/music/title';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { addMenuButtons } from '../ui/menuButtons';
import { addPressAnywhere } from '../ui/pressAnywhere';
import { screenShapeOf, screenSizeOf } from '../ui/screen';
import { drawPanel } from '../ui/shapes';
import { SPRITE_KEYS } from '../ui/sprites';
import { centeredTextY } from '../ui/textLayout';
import { TEXT_COLORS } from '../ui/theme';
import { withClick } from '../ui/withClick';
import {
  goToDaySelect,
  goToShopName,
  readIsConfirmingErase,
  startNewGame,
  type ResumableScene,
  type TitleRequest,
} from './navigation';
import { addSoundButton } from './soundButton';
import { addStorageNotice } from './storageNotice';

interface Layout {
  /** 배경 그림의 맨 위가 놓이는 높이 */
  readonly backdropTop: number;
  readonly logoTop: number;
  /** 두 사람이 화면 양 끝에서 떨어진 거리와 발끝 높이 */
  readonly people: { readonly fromEdge: number; readonly bottom: number };
  readonly messageTop: number;
  readonly hintY: number;
}

/** 배경·로고·사람은 이야기 장면처럼 STORY_STAGE_SCALE배로 키운다 */
const LAYOUTS: Readonly<Record<ScreenShape, Layout>> = {
  wide: {
    backdropTop: -STORY_STAGE_HEADROOM * STORY_STAGE_SCALE,
    logoTop: 10,
    people: { fromEdge: 104, bottom: 260 },
    messageTop: 257,
    hintY: 288,
  },
  tall: {
    backdropTop: 0,
    logoTop: 48,
    people: { fromEdge: 62, bottom: 500 },
    messageTop: 535,
    hintY: 564,
  },
};
/** 버튼 위에 안내를 적는 카드. 풀밭과 길에 걸쳐 있어서 바탕을 깔아야 글자가 읽힌다. 폭은 글자에 맞춘다 */
const MESSAGE = { height: 21, paddingX: 12 } as const;
const HINT_SCALE = 2;

const BLINK_MS = 500;

export class TitleScene extends Phaser.Scene implements ResumableScene {
  /** 메뉴와 '정말 지울까요?' 중 지금 떠 있는 것 */
  private menu: Phaser.GameObjects.GameObject[] = [];
  private layout = LAYOUTS.wide;
  private centerX = 0;
  /** '정말 지울까요?'가 떠 있는지 */
  private isConfirmingErase = false;

  constructor() {
    super('Title');
  }

  init(data: unknown): void {
    this.isConfirmingErase = readIsConfirmingErase(data);
  }

  create(): void {
    this.menu = [];
    this.layout = LAYOUTS[screenShapeOf(this)];
    this.centerX = screenSizeOf(this).width / 2;
    this.addStage();
    addStorageNotice(this);
    // 한 번 누르기 전에는 소리가 안 나서 곡이 기다린다. 그래서 메뉴보다 먼저 아무 데나 누르게 한다
    gameAudio.playMusic(TITLE);
    if (this.isConfirmingErase) this.showEraseConfirm();
    else if (gameAudio.isUnlocked) this.showMenu();
    else this.showPressToStart();
    addSoundButton(this);
  }

  /** 기록을 지울지 묻는 중에 화면을 돌려도 계속 묻는다 */
  resumeData(): object {
    const request: TitleRequest = { isConfirmingErase: this.isConfirmingErase };
    return request;
  }

  private addStage(): void {
    const { centerX } = this;
    const { backdropTop, logoTop, people } = this.layout;
    const saemiX = centerX * 2 - people.fromEdge;
    const logoKey = SPRITE_KEYS.titleLogo(screenShapeOf(this));
    // 성이 한가운데 오게 한다. 세로 화면에서는 배경 양옆이 잘린다
    this.addPicture(SPRITE_KEYS.titleBackdrop, centerX, backdropTop).setOrigin(0.5, 0);
    this.addPicture(logoKey, centerX, logoTop).setOrigin(0.5, 0);
    this.addPicture(SPRITE_KEYS.mingu('stand'), people.fromEdge, people.bottom).setOrigin(0.5, 1);
    this.addPicture(SPRITE_KEYS.saemi('laugh'), saemiX, people.bottom).setOrigin(0.5, 1);
  }

  private addPicture(key: string, x: number, y: number): Phaser.GameObjects.Image {
    return this.add.image(x, y, key).setScale(STORY_STAGE_SCALE);
  }

  private showPressToStart(): void {
    const hint = addPixelText(this, {
      x: this.centerX,
      y: this.layout.hintY,
      text: '눌러서 시작',
      color: TEXT_COLORS.accent,
      scale: HINT_SCALE,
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
    this.isConfirmingErase = false;
    if (!saveStore.hasSave) {
      const start = { label: '시작하기', onPress: () => startNewGame(this), isPrimary: true };
      this.replaceMenu(addMenuButtons(this, [start]));
      return;
    }
    const { unlockedDay, coins } = saveStore.data;
    this.replaceMenu([
      ...this.addMessage(`${unlockedDay}일차 · 모은 돈 ${coins}`, TEXT_COLORS.normal),
      ...addMenuButtons(this, [
        { label: '이어하기', onPress: () => this.resume(), isPrimary: true },
        { label: '처음부터 하기', onPress: () => this.showEraseConfirm() },
      ]),
    ]);
  }

  /** '취소'를 '처음부터 하기'가 있던 자리에 두고 엔터에도 묶는다. 실수로 두 번 눌러도 기록이 지워지지 않는다 */
  private showEraseConfirm(): void {
    this.isConfirmingErase = true;
    this.replaceMenu([
      ...this.addMessage('지금까지 한 기록이 모두 사라져요. 처음부터 할까요?', TEXT_COLORS.angry),
      ...addMenuButtons(this, [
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
    const { centerX } = this;
    const { height, paddingX } = MESSAGE;
    const top = this.layout.messageTop;
    const card = this.add.graphics();
    const y = centeredTextY(top, height);
    const label = addPixelText(this, { x: centerX, y, text, color, align: 'center' });
    const width = label.width + paddingX * 2;
    const left = Math.round(centerX - width / 2);
    drawPanel(card, { left, top, width, height }, 'card');
    return [card, label];
  }
}
