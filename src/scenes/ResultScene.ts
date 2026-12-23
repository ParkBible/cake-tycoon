import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { GAME_WIDTH } from '../config';
import { parseDayResult, type DayResult } from '../core/day';
import { nextOpenDay } from '../core/save';
import { MAX_STARS, isCleared, type Stars } from '../core/scoring';
import { signName } from '../core/shopName';
import { newStoryAfter } from '../core/story';
import { isRecord } from '../core/validate';
import { LAST_DAY } from '../data/days';
import { MENU } from '../data/music/menu';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { MENU_BUTTON, addButtonRow } from '../ui/TextButton';
import { addMenuBackdrop } from '../ui/menuHeader';
import type { Rect } from '../ui/rect';
import { drawPanel, fillRect } from '../ui/shapes';
import { SPRITE_KEYS } from '../ui/sprites';
import { addStarRow } from '../ui/starRow';
import { TEXT_COLORS, paletteColor } from '../ui/theme';
import { goToDaySelect, goToGame, goToShop, goToStory, goToTitle, readDay } from './navigation';
import { addSoundButton } from './soundButton';

// 정산 화면 배치 (640×360). 영수증 한 장에 결과를 적고, 양옆에 민구와 새미가 선다
const RECEIPT: Rect = { left: 130, top: 58, width: 380, height: 188 };
const STARS_ROW = { centerX: GAME_WIDTH / 2, top: 68, size: 'big' } as const;
const MESSAGE_Y = 106;
/** 별 셋일 때 글자 대신 놓는 PERFECT! 그림. 마지막 날에는 오른쪽에 한마디가 이어진다 */
const PERFECT = { top: 104, noteGap: 8 } as const;
const MONEY_Y = 126;
const COINS_Y = 160;
/** 번 돈과 자세한 내용을 나누는 줄 */
const DIVIDER: Rect = { left: RECEIPT.left + 16, top: 186, width: RECEIPT.width - 32, height: 1 };
const GOALS_Y = 194;
const CUSTOMERS_Y = 214;
const PEOPLE = { minguX: 65, saemiX: GAME_WIDTH - 65, bottom: 284 } as const;
const BUTTONS = { ...MENU_BUTTON, top: 284 } as const;

const MESSAGES: Record<Exclude<Stars, 3>, string> = {
  0: '목표를 못 채웠어요. 번 돈으로 상점에 가 볼까요?',
  1: '목표 달성!',
  2: '잘했어요!',
};
const LAST_DAY_MESSAGE = `${LAST_DAY}일 영업을 모두 마쳤어요!`;

export class ResultScene extends Phaser.Scene {
  private finished: { readonly day: number; readonly result: DayResult } | null = null;

  constructor() {
    super('Result');
  }

  init(data: unknown): void {
    const day = readDay(data);
    const result = isRecord(data) ? parseDayResult(data.result) : null;
    this.finished = day !== null && result ? { day, result } : null;
  }

  create(): void {
    // 정산 결과 없이 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!this.finished) {
      goToTitle(this);
      return;
    }
    const { day, result } = this.finished;
    // 이번 결과는 GameScene이 문을 닫을 때 이미 저장했다
    const save = saveStore.data;
    gameAudio.playMusic(MENU);

    const cleared = isCleared(result.stars);
    addMenuBackdrop(this, `${signName(save.shopName)} ${day}일차 영업 끝!`);
    addSoundButton(this);
    this.addPeople(cleared);
    const g = this.add.graphics();
    drawPanel(g, RECEIPT, 'card');
    fillRect(g, DIVIDER, paletteColor('P'));

    addStarRow(this, STARS_ROW, result.stars, MAX_STARS);
    const note = cleared && day === LAST_DAY ? LAST_DAY_MESSAGE : null;
    if (result.stars === MAX_STARS) this.addPerfect(note);
    else {
      this.addCenteredText(
        MESSAGE_Y,
        [MESSAGES[result.stars], note].filter(Boolean).join(' '),
        cleared ? TEXT_COLORS.normal : TEXT_COLORS.angry,
      );
    }
    this.addCenteredText(MONEY_Y, `번 돈 ${result.money}`, TEXT_COLORS.earned, 2);
    this.addCenteredText(COINS_Y, `모은 돈 ${save.coins}`, TEXT_COLORS.normal);

    const [one, two, three] = result.goals;
    this.addCenteredText(GOALS_Y, `별 1개 ${one} · 2개 ${two} · 3개 ${three}`, TEXT_COLORS.normal);
    this.addCenteredText(
      CUSTOMERS_Y,
      `내준 손님 ${result.servedCount} · 놓친 손님 ${result.lostCount}`,
      TEXT_COLORS.normal,
    );

    // 이야기가 이어지는 날은 다른 버튼을 눌러 지나치지 않게 버튼을 하나만 둔다.
    // 다시 하기와 상점은 이야기가 끝나고 가는 날짜 고르기에서 할 수 있다
    const story = newStoryAfter(save, day, result.stars);
    if (story) {
      addButtonRow(this, BUTTONS, [
        { label: '이어서', onPress: () => goToStory(this, story), isPrimary: true },
      ]);
      return;
    }

    const nextDay = nextOpenDay(save, day);
    addButtonRow(this, BUTTONS, [
      { label: '다시 하기', onPress: () => goToGame(this, day), isPrimary: nextDay === null },
      { label: '상점', onPress: () => goToShop(this, nextDay ?? day) },
      // 다음 날이 안 열렸거나 마지막 날이면 대신 날짜 고르기로 보낸다
      nextDay === null
        ? { label: '날짜 고르기', onPress: () => goToDaySelect(this) }
        : { label: '다음 날', onPress: () => goToGame(this, nextDay), isPrimary: true },
    ]);
  }

  private addPeople(cleared: boolean): void {
    const { minguX, saemiX, bottom } = PEOPLE;
    const mingu = SPRITE_KEYS.mingu(cleared ? 'stand' : 'sulk');
    const saemi = SPRITE_KEYS.saemi(cleared ? 'laugh' : 'explain');
    this.add.image(minguX, bottom, mingu).setOrigin(0.5, 1);
    this.add.image(saemiX, bottom, saemi).setOrigin(0.5, 1);
  }

  private addPerfect(note: string | null): void {
    const word = this.add.image(0, PERFECT.top, SPRITE_KEYS.bigWord('perfect')).setOrigin(0);
    const label =
      note && addPixelText(this, { x: 0, y: MESSAGE_Y, text: note, color: TEXT_COLORS.normal });
    const noteWidth = label ? PERFECT.noteGap + label.width : 0;
    word.setX(Math.round(GAME_WIDTH / 2 - (word.width + noteWidth) / 2));
    if (label) label.setX(word.x + word.width + PERFECT.noteGap);
  }

  private addCenteredText(y: number, text: string, color: string, scale = 1): void {
    addPixelText(this, { x: GAME_WIDTH / 2, y, text, color, scale, align: 'center' });
  }
}
