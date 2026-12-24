import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import type { ScreenShape } from '../config';
import { coinsAfter, type Journey } from '../core/alley/journey';
import { heartsOf } from '../core/alley/neighbors';
import { parseDayResult, type DayResult } from '../core/day';
import { nextOpenDay } from '../core/save';
import { MAX_STARS, isCleared, type Stars } from '../core/scoring';
import { signName } from '../core/shopName';
import { newStoryAfter } from '../core/story';
import { isRecord } from '../core/validate';
import { FOLK_NAMES } from '../data/alley/cast';
import { FAVORS } from '../data/alley/favors';
import { LAST_DAY } from '../data/days';
import { MENU } from '../data/music/menu';
import { saveStore } from '../storage/saveStore';
import type { FavorResult } from '../core/favor';
import { HEART_ROW, HeartRow } from '../ui/HeartRow';
import { addPixelText, type PixelText } from '../ui/PixelText';
import { addMenuButtons } from '../ui/menuButtons';
import { addMenuBackdrop } from '../ui/menuHeader';
import { rectCenterX, type Rect } from '../ui/rect';
import { screenShapeOf, screenSizeOf } from '../ui/screen';
import { drawPanel, fillRect } from '../ui/shapes';
import { SPRITE_KEYS } from '../ui/sprites';
import { addStarRow } from '../ui/starRow';
import { TEXT_COLORS, paletteColor } from '../ui/theme';
import {
  goToDaySelect,
  goToEvening,
  goToGame,
  goToShop,
  goToStory,
  goToTitle,
  readDay,
  readJourney,
  restartGame,
} from './navigation';
import { addSoundButton } from './soundButton';

interface Layout {
  /** 제목에서 가게 이름과 'N일차 영업 끝!' 사이. 세로 화면에서는 이름이 길면 한 줄에 다 안 들어간다 */
  readonly titleSeparator: ' ' | '\n';
  /** 결과를 적는 영수증 한 장 */
  readonly receipt: Rect;
  /** 왼쪽의 민구와 오른쪽의 새미. 화면 양 끝에서 같은 거리에 선다. bottom은 발끝 높이 */
  readonly people: { readonly marginX: number; readonly bottom: number };
}

const LAYOUTS: Readonly<Record<ScreenShape, Layout>> = {
  // 영수증 양옆에 선다
  wide: {
    titleSeparator: ' ',
    receipt: { left: 130, top: 58, width: 380, height: 206 },
    people: { marginX: 65, bottom: 284 },
  },
  // 영수증 아래에 나란히 선다. 버튼이 두 줄일 때도 발이 가려지지 않는 높이다
  tall: {
    titleSeparator: '\n',
    receipt: { left: 12, top: 140, width: 336, height: 206 },
    people: { marginX: 110, bottom: 492 },
  },
};
// 영수증에 적는 것들의 높이. 영수증 위쪽 끝에서부터 잰다
const STARS_TOP = 10;
const MESSAGE_Y = 48;
/** 별 셋일 때 글자 대신 놓는 PERFECT! 그림. 마지막 날에는 오른쪽에 한마디가 이어진다 */
const PERFECT = { top: 46, noteGap: 8 } as const;
const MONEY_Y = 68;
const COINS_Y = 102;
/** 번 돈과 자세한 내용을 나누는 줄 */
const DIVIDER = { top: 128, marginX: 16 } as const;
const GOALS_Y = 136;
const CUSTOMERS_Y = 156;
const FAVOR_Y = 176;
/** 부탁을 지키고 한 칸 찬 이웃의 하트. 글자 오른쪽에 놓는다 */
const FAVOR_HEARTS = { gap: 8, top: 4 } as const;

const MESSAGES: Record<Exclude<Stars, 3>, string> = {
  0: '목표를 못 채웠어요. 번 돈으로 상점에 가 볼까요?',
  1: '목표 달성!',
  2: '잘했어요!',
};
/** 2판은 목표를 못 채워도 날이 흘러간다 */
const KEEP_GOING_MESSAGE = '목표는 못 채웠어요. 그래도 내일은 와요!';
const LAST_DAY_MESSAGE = `${LAST_DAY}일 영업을 모두 마쳤어요!`;

interface Finished {
  readonly day: number;
  readonly result: DayResult;
  /** 골목을 다녀온 날이면 2판의 기록. 1판의 장사면 null */
  readonly journey: Journey | null;
}

export class ResultScene extends Phaser.Scene {
  private finished: Finished | null = null;
  private layout: Layout = LAYOUTS.wide;

  constructor() {
    super('Result');
  }

  init(data: unknown): void {
    const day = readDay(data);
    const result = isRecord(data) ? parseDayResult(data.result) : null;
    this.finished = day !== null && result ? { day, result, journey: readJourney(data) } : null;
  }

  create(): void {
    // 정산 결과 없이 들어오면 보여 줄 게 없으니 타이틀로 돌려보낸다
    if (!this.finished) {
      goToTitle(this);
      return;
    }
    const { day, result, journey } = this.finished;
    this.layout = LAYOUTS[screenShapeOf(this)];
    // 이번 결과는 GameScene이 문을 닫을 때 이미 저장했다
    const save = saveStore.data;
    gameAudio.playMusic(MENU);

    const cleared = isCleared(result.stars);
    const title = [signName(save.shopName), `${day}일차 영업 끝!`];
    addMenuBackdrop(this, title.join(this.layout.titleSeparator));
    addSoundButton(this);
    this.addPeople(cleared);
    const g = this.add.graphics();
    const { receipt } = this.layout;
    drawPanel(g, receipt, 'card');
    const divider: Rect = {
      left: receipt.left + DIVIDER.marginX,
      top: receipt.top + DIVIDER.top,
      width: receipt.width - DIVIDER.marginX * 2,
      height: 1,
    };
    fillRect(g, divider, paletteColor('P'));

    const starRow = {
      centerX: rectCenterX(receipt),
      top: receipt.top + STARS_TOP,
      size: 'big',
    } as const;
    addStarRow(this, starRow, result.stars, MAX_STARS);
    const note = cleared && day === LAST_DAY ? LAST_DAY_MESSAGE : null;
    if (result.stars === MAX_STARS) this.addPerfect(note);
    else {
      this.addCenteredText(
        MESSAGE_Y,
        [journey && !cleared ? KEEP_GOING_MESSAGE : MESSAGES[result.stars], note]
          .filter(Boolean)
          .join(' '),
        cleared || journey ? TEXT_COLORS.normal : TEXT_COLORS.angry,
      );
    }
    this.addCenteredText(MONEY_Y, `번 돈 ${result.money}`, TEXT_COLORS.earned, 2);
    // 1판은 문을 닫을 때 이미 챙겼고, 2판은 저녁으로 넘어갈 때 챙긴다
    const coins = journey ? coinsAfter(journey, result.money) : save.coins;
    this.addCenteredText(COINS_Y, `모은 돈 ${coins}`, TEXT_COLORS.normal);

    const [one, two, three] = result.goals;
    this.addCenteredText(GOALS_Y, `별 1개 ${one} · 2개 ${two} · 3개 ${three}`, TEXT_COLORS.normal);
    this.addCenteredText(
      CUSTOMERS_Y,
      `내준 손님 ${result.servedCount} · 놓친 손님 ${result.lostCount}`,
      TEXT_COLORS.normal,
    );

    if (result.favor) this.addFavor(result.favor, journey);

    if (journey) {
      addMenuButtons(this, [
        { label: '다시 하기', onPress: () => restartGame(this, day, journey, result) },
        {
          label: '저녁으로',
          onPress: () => goToEvening(this, journey, result.money),
          isPrimary: true,
        },
      ]);
      return;
    }

    // 이야기가 이어지는 날은 다른 버튼을 눌러 지나치지 않게 버튼을 하나만 둔다.
    // 다시 하기와 상점은 이야기가 끝나고 가는 날짜 고르기에서 할 수 있다
    const story = newStoryAfter(save, day, result.stars);
    if (story) {
      addMenuButtons(this, [
        { label: '이어서', onPress: () => goToStory(this, story), isPrimary: true },
      ]);
      return;
    }

    const nextDay = nextOpenDay(save, day);
    addMenuButtons(this, [
      { label: '다시 하기', onPress: () => goToGame(this, day), isPrimary: nextDay === null },
      { label: '상점', onPress: () => goToShop(this, nextDay ?? day) },
      // 다음 날이 안 열렸거나 마지막 날이면 대신 날짜 고르기로 보낸다
      nextDay === null
        ? { label: '날짜 고르기', onPress: () => goToDaySelect(this) }
        : { label: '다음 날', onPress: () => goToGame(this, nextDay), isPrimary: true },
    ]);
  }

  /** 이웃의 부탁이었으면 누구의 것인지 적고, 지켰으면 한 칸 찬 하트도 보여 준다 */
  private addFavor({ isDone, reward }: FavorResult, journey: Journey | null): void {
    const color = isDone ? TEXT_COLORS.earned : TEXT_COLORS.normal;
    const done = `성공! +${reward}`;
    const id = journey?.morning.favor;
    if (!journey || !id) {
      this.addCenteredText(FAVOR_Y, `오늘의 부탁 ${isDone ? done : '못 했어요'}`, color);
      return;
    }
    const { from } = FAVORS[id];
    const title = `${FOLK_NAMES[from]}의 부탁`;
    const label = this.addCenteredText(
      FAVOR_Y,
      isDone ? `${title} ${done}` : `${title}은 다음에 꼭!`,
      color,
    );
    if (!isDone) return;
    label.setX(label.x - Math.round((HEART_ROW.width + FAVOR_HEARTS.gap) / 2));
    const heartsLeft = Math.round(label.x + label.width / 2) + FAVOR_HEARTS.gap;
    const heartsTop = label.y + FAVOR_HEARTS.top;
    this.add.existing(new HeartRow(this, heartsLeft, heartsTop)).show(heartsOf(journey, from));
  }

  private addPeople(cleared: boolean): void {
    const { marginX, bottom } = this.layout.people;
    const mingu = SPRITE_KEYS.mingu(cleared ? 'stand' : 'sulk');
    const saemi = SPRITE_KEYS.saemi(cleared ? 'laugh' : 'explain');
    this.add.image(marginX, bottom, mingu).setOrigin(0.5, 1);
    this.add.image(screenSizeOf(this).width - marginX, bottom, saemi).setOrigin(0.5, 1);
  }

  private addPerfect(note: string | null): void {
    const { receipt } = this.layout;
    const word = this.add
      .image(0, receipt.top + PERFECT.top, SPRITE_KEYS.bigWord('perfect'))
      .setOrigin(0);
    const y = receipt.top + MESSAGE_Y;
    const label = note && addPixelText(this, { x: 0, y, text: note, color: TEXT_COLORS.normal });
    const noteWidth = label ? PERFECT.noteGap + label.width : 0;
    word.setX(Math.round(rectCenterX(receipt) - (word.width + noteWidth) / 2));
    if (label) label.setX(word.x + word.width + PERFECT.noteGap);
  }

  /** y는 영수증 위쪽 끝에서부터 잰 높이 */
  private addCenteredText(y: number, text: string, color: string, scale = 1): PixelText {
    const { receipt } = this.layout;
    return addPixelText(this, {
      x: rectCenterX(receipt),
      y: receipt.top + y,
      text,
      color,
      scale,
      align: 'center',
    });
  }
}
