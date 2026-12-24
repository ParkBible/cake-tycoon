import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import type { ScreenShape } from '../config';
import { clipShopName, fillShopName, finishShopName, nameShop, signName } from '../core/shopName';
import { LEMON_CAKE } from '../data/music/lemonCake';
import { MENU } from '../data/music/menu';
import type { SaemiMood } from '../data/people';
import { DEFAULT_SHOP_NAME, NAMING_LINES } from '../data/shopName';
import { SPEAKER_NAMES } from '../data/story';
import { touchQuery } from '../display/touchDevice';
import { saveStore } from '../storage/saveStore';
import { DialogBox } from '../ui/DialogBox';
import { TextInput } from '../ui/TextInput';
import { addButtonColumn, addButtonRow, type RowButton, type TextButton } from '../ui/TextButton';
import { MENU_BUTTON } from '../ui/menuButtons';
import { screenShapeOf } from '../ui/screen';
import { SPRITE_KEYS } from '../ui/sprites';
import {
  goToDaySelect,
  goToGame,
  readShopNameRequest,
  type ResumableScene,
  type ShopNameDraft,
  type ShopNameRequest,
} from './navigation';
import { StoryStage } from './story/StoryStage';
import { SIGN_BOARD } from './story/stageLayout';
import type { StageCut } from './story/stageView';

interface Layout {
  readonly addButtons: (scene: Phaser.Scene, buttons: readonly RowButton[]) => TextButton[];
}

const LAYOUTS: Readonly<Record<ScreenShape, Layout>> = {
  // 인물의 발끝과 대화창 사이. 휴대폰 키보드에 가려져도 키보드의 완료 버튼으로 정할 수 있다
  wide: {
    addButtons: (scene, buttons) => addButtonRow(scene, { ...MENU_BUTTON, top: 226 }, buttons),
  },
  // 대화창 위 왼쪽에 새미가 크게 서 있어서, 그 오른쪽에 위아래로 쌓는다
  tall: {
    addButtons: (scene, buttons) =>
      addButtonColumn(scene, { centerX: 266, top: 440, width: 140, height: 36, gap: 12 }, buttons),
  },
};
const FIRST_DAY = 1;

/** 인트로의 마지막 장면과 같은 가게 앞 */
const NAMING_CUT: StageCut = {
  backdrop: 'shop-front',
  actors: [
    { person: 'mingu', pose: 'stand', spot: 'left' },
    { person: 'saemi', pose: 'explain', spot: 'right' },
  ],
  cake: null,
};

/**
 * 새미가 가게 이름을 물어보는 화면. 처음 지을 때도, 날짜 고르기에서 이름을 바꿀 때도 쓴다.
 * 휴대폰 키보드의 완료를 잘못 눌러도 고칠 수 있게 간판을 달기 전에 한 번 더 묻는다
 */
export class ShopNameScene extends Phaser.Scene implements ResumableScene {
  private request: ShopNameRequest = { isNewGame: false, draft: null };
  private sign: TextInput | null = null;
  /** 정하기를 누르고 새미가 되묻는 중인지 */
  private isConfirming = false;
  private buttons: TextButton[] = [];

  constructor() {
    super('ShopName');
  }

  init(data: unknown): void {
    this.request = readShopNameRequest(data);
    this.sign = null;
    this.isConfirming = false;
    this.buttons = [];
  }

  create(): void {
    const { shopName, upgrades } = saveStore.data;
    const { draft } = this.request;
    const isRenaming = shopName !== null;
    // 처음 지을 때는 인트로 마지막 장면과 같은 가게 앞이라 같은 곡을, 바꿀 때는 메뉴에서 듣던 곡을 이어서 튼다
    gameAudio.playMusic(isRenaming ? MENU : LEMON_CAKE);
    const stage = this.add.existing(
      new StoryStage(this, { decorLevel: upgrades.decor, shopName: signName(shopName) }),
    );
    stage.show(NAMING_CUT, 'saemi');
    const box = this.add.existing(new DialogBox(this));
    const say = (text: string, mood: SaemiMood) => {
      box.render({
        name: SPEAKER_NAMES.saemi,
        standing: SPRITE_KEYS.saemiStanding(mood),
        text: box.wrap(text),
        isWaiting: false,
      });
    };

    const askName = () => {
      this.isConfirming = false;
      say(isRenaming ? NAMING_LINES.askAgain : NAMING_LINES.ask, 'calm');
      // 처음 지을 때는 이름 없이 장사를 시작할 수 없으니 취소가 없다
      const cancel = { label: '취소', onPress: () => goToDaySelect(this) };
      this.replaceButtons([
        ...(isRenaming ? [cancel] : []),
        { label: '정하기', onPress: confirmName, isPrimary: true },
      ]);
      sign.unlock();
      // 휴대폰에서는 키보드가 갑자기 올라와 새미의 말을 가리지 않게, 간판을 누를 때까지 기다린다
      if (!touchQuery.matches) sign.focus();
    };
    const confirmName = () => {
      this.isConfirming = true;
      const name = finishShopName(sign.value);
      sign.lock(name);
      say(fillShopName(NAMING_LINES.confirm, name), 'laugh');
      this.replaceButtons([
        { label: '다시 짓기', onPress: askName },
        { label: '간판 달기', onPress: () => this.hangSign(name), isPrimary: true },
      ]);
    };
    const sign = new TextInput(this, {
      rect: stage.screenRectOf(SIGN_BOARD),
      label: '가게 이름',
      placeholder: DEFAULT_SHOP_NAME.sign,
      value: draft?.name ?? shopName ?? '',
      clip: clipShopName,
      onSubmit: confirmName,
    });
    this.sign = sign;
    if (draft?.isConfirming) {
      confirmName();
      return;
    }
    askName();
    // 바꾸러 왔으면 새 이름을 바로 칠 수 있게 한다. '다시 짓기'로 돌아왔거나 치던 중이면 오타만 고칠 수 있게 골라 두지 않는다
    if (!touchQuery.matches && !draft) sign.selectAll();
  }

  /** 화면을 돌려도 치던 이름이 남는다 */
  resumeData(): object {
    const draft: ShopNameDraft | null = this.sign && {
      name: this.sign.value,
      isConfirming: this.isConfirming,
    };
    const request: ShopNameRequest = { ...this.request, draft };
    return request;
  }

  private hangSign(name: string): void {
    saveStore.save(nameShop(saveStore.data, name));
    if (this.request.isNewGame) goToGame(this, FIRST_DAY);
    else goToDaySelect(this);
  }

  private replaceButtons(buttons: readonly RowButton[]): void {
    for (const button of this.buttons) button.destroy();
    this.buttons = LAYOUTS[screenShapeOf(this)].addButtons(this, buttons);
  }
}
