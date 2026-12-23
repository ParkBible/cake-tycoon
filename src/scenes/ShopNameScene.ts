import Phaser from 'phaser';
import { clipShopName, fillShopName, finishShopName, nameShop } from '../core/shopName';
import type { SaemiMood } from '../data/people';
import { DEFAULT_SHOP_NAME, NAMING_LINES } from '../data/shopName';
import { SPEAKER_NAMES } from '../data/story';
import { touchQuery } from '../display/touchDevice';
import { saveStore } from '../storage/saveStore';
import { DialogBox } from '../ui/DialogBox';
import { TextInput } from '../ui/TextInput';
import { MENU_BUTTON, addButtonRow, type RowButton, type TextButton } from '../ui/TextButton';
import { SPRITE_KEYS } from '../ui/sprites';
import { goToDaySelect, goToGame, readIsNewGame } from './navigation';
import { StoryStage } from './story/StoryStage';
import { SIGN_BOARD } from './story/stageLayout';

/** 인물의 발끝과 대화창 사이. 휴대폰 키보드에 가려져도 키보드의 완료 버튼으로 정할 수 있다 */
const BUTTONS = { ...MENU_BUTTON, top: 226 } as const;
const FIRST_DAY = 1;

/** 새미가 빈 간판을 보고 가게 이름을 물어보는 화면. 이름은 나중에 못 바꾸니 간판을 달기 전에 한 번 더 묻는다 */
export class ShopNameScene extends Phaser.Scene {
  private isNewGame = false;
  private buttons: TextButton[] = [];
  /** 간판에 달기 전에 확인받는 이름. 아직 치는 중이면 null */
  private chosenName: string | null = null;

  constructor() {
    super('ShopName');
  }

  init(data: unknown): void {
    this.isNewGame = readIsNewGame(data);
    this.buttons = [];
    this.chosenName = null;
  }

  create(): void {
    this.add.existing(new StoryStage(this, saveStore.data.upgrades.decor)).show({
      backdrop: 'shop-front',
      actors: [
        { person: 'mingu', pose: 'stand', spot: 'left' },
        { person: 'saemi', pose: 'explain', spot: 'right' },
      ],
      cake: null,
    });
    const box = this.add.existing(new DialogBox(this));
    const say = (text: string, mood: SaemiMood) => {
      const face = SPRITE_KEYS.saemiFace(mood);
      box.render({
        name: SPEAKER_NAMES.saemi,
        face,
        text: box.wrap(text, face),
        isWaiting: false,
      });
    };

    const askName = () => {
      this.chosenName = null;
      say(NAMING_LINES.ask, 'calm');
      this.replaceButtons([{ label: '정하기', onPress: confirmName, isPrimary: true }]);
      sign.unlock();
      // 휴대폰에서는 키보드가 갑자기 올라와 새미의 말을 가리지 않게, 간판을 누를 때까지 기다린다
      if (!touchQuery.matches) sign.focus();
    };
    const confirmName = () => {
      const name = finishShopName(sign.value);
      this.chosenName = name;
      sign.lock(name);
      say(fillShopName(NAMING_LINES.confirm, name), 'laugh');
      this.replaceButtons([
        { label: '다시 짓기', onPress: askName },
        { label: '간판 달기', onPress: () => this.hangSign(name), isPrimary: true },
      ]);
    };
    const sign = new TextInput(this, {
      rect: SIGN_BOARD,
      label: '가게 이름',
      placeholder: DEFAULT_SHOP_NAME.sign,
      clip: clipShopName,
      onSubmit: confirmName,
    });
    askName();

    // 이름을 정한 엔터를 떼지 않고 있어도 간판이 저절로 달리지 않게, 꾹 눌러 반복되는 입력은 버린다
    this.input.keyboard?.on('keydown-ENTER', (event: KeyboardEvent) => {
      if (this.chosenName !== null && !event.repeat) this.hangSign(this.chosenName);
    });
  }

  private hangSign(name: string): void {
    saveStore.save(nameShop(saveStore.data, name));
    if (this.isNewGame) goToGame(this, FIRST_DAY);
    else goToDaySelect(this);
  }

  private replaceButtons(buttons: readonly RowButton[]): void {
    for (const button of this.buttons) button.destroy();
    this.buttons = addButtonRow(this, BUTTONS, buttons);
  }
}
