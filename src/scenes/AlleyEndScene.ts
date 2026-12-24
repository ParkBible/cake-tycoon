import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import type { ScreenShape } from '../config';
import { abilityHelp } from '../core/abilities';
import type { Journey } from '../core/alley/journey';
import { ABILITY_IDS, ABILITY_NAMES, STARTING_ABILITIES } from '../data/abilities';
import { LAST_ALLEY_DAY } from '../data/alley/mainStories';
import { MENU } from '../data/music/menu';
import { journeyStore } from '../storage/journeyStore';
import { addPixelText } from '../ui/PixelText';
import { addMenuButtons } from '../ui/menuButtons';
import { addMenuBackdrop } from '../ui/menuHeader';
import { rectCenterX, type Rect } from '../ui/rect';
import { screenShapeOf } from '../ui/screen';
import { drawPanel } from '../ui/shapes';
import { SPRITE_KEYS } from '../ui/sprites';
import { TEXT_COLORS } from '../ui/theme';
import { goToEraseConfirm, goToTitle, readJourney } from './navigation';
import { addSoundButton } from './soundButton';

interface Layout {
  readonly card: Rect;
  /** 카드 아래에 나란히 선 민구와 새미. 발끝 높이 */
  readonly people: { readonly centerX: number; readonly spread: number; readonly bottom: number };
}

const LAYOUTS: Readonly<Record<ScreenShape, Layout>> = {
  wide: {
    card: { left: 150, top: 58, width: 340, height: 206 },
    people: { centerX: 320, spread: 230, bottom: 262 },
  },
  tall: {
    card: { left: 12, top: 140, width: 336, height: 206 },
    people: { centerX: 180, spread: 34, bottom: 470 },
  },
};
// 카드에 적는 것들의 높이. 카드 위쪽 끝에서부터 잰다
const COINS_Y = 14;
const ABILITY_ROW = { top: 58, step: 26, left: 34, iconGap: 22, helpX: 150, textY: -1 } as const;
const NOTE_Y = 138;
const NOTE_LINE_HEIGHT = 20;
/** 만드는 중이라는 말. V3에서 5일차까지 만들면 고친다 */
const NOTES = [
  '여기까지 만들었어요. 종 그림의 비밀과',
  '한결과의 대결은 4일차에서 이어질 거예요!',
] as const;
const SAVED_NOTE = '기록은 남아 있으니 그때 이어서 해요';

/** 만들어 둔 날을 다 지낸 뒤에 사흘을 돌아보는 화면. 이야기를 끝까지 만들면 없앤다 */
export class AlleyEndScene extends Phaser.Scene {
  private journey: Journey | null = null;

  constructor() {
    super('AlleyEnd');
  }

  init(data: unknown): void {
    this.journey = readJourney(data);
  }

  create(): void {
    // 지낸 기록 없이 들어오면 돌아볼 것이 없으니 타이틀로 돌려보낸다
    if (!this.journey) {
      goToTitle(this, 'second');
      return;
    }
    const { journey } = this;
    const { card, people } = LAYOUTS[screenShapeOf(this)];
    // 다음 날 아침으로 적어 둔다. 뒷날을 만들면 거기서부터 이어진다
    journeyStore.keepMorning(journey);
    gameAudio.playMusic(MENU);
    addMenuBackdrop(this, `${LAST_ALLEY_DAY}일이 지났어요`);
    addSoundButton(this);
    for (const [key, side] of [
      [SPRITE_KEYS.mingu('stand'), -1],
      [SPRITE_KEYS.saemi('laugh'), 1],
    ] as const) {
      this.add.image(people.centerX + side * people.spread, people.bottom, key).setOrigin(0.5, 1);
    }
    drawPanel(this.add.graphics(), card, 'card');
    this.addCentered(card, COINS_Y, `모은 돈 ${journey.coins}`, TEXT_COLORS.earned, 2);
    this.addAbilities(card, journey);
    const notes = journeyStore.isPersistent ? [...NOTES, SAVED_NOTE] : NOTES;
    notes.forEach((note, index) =>
      this.addCentered(card, NOTE_Y + index * NOTE_LINE_HEIGHT, note, TEXT_COLORS.accent),
    );
    addMenuButtons(this, [
      { label: '타이틀로', onPress: () => goToTitle(this, 'second'), isPrimary: true },
      { label: '첫날부터', onPress: () => goToEraseConfirm(this, 'second') },
    ]);
  }

  private addAbilities(card: Rect, { abilities }: Journey): void {
    ABILITY_IDS.forEach((id, index) => {
      const x = card.left + ABILITY_ROW.left;
      const y = card.top + ABILITY_ROW.top + index * ABILITY_ROW.step;
      this.add.image(x, y, SPRITE_KEYS.abilityIcon(id)).setOrigin(0);
      const levels = `${ABILITY_NAMES[id]} ${STARTING_ABILITIES[id]} → ${abilities[id]}`;
      const text = { y: y + ABILITY_ROW.textY, color: TEXT_COLORS.normal } as const;
      addPixelText(this, { ...text, x: x + ABILITY_ROW.iconGap, text: levels });
      addPixelText(this, {
        ...text,
        x: card.left + ABILITY_ROW.helpX,
        text: abilityHelp(id, abilities) ?? '',
        color: TEXT_COLORS.earned,
      });
    });
  }

  private addCentered(card: Rect, y: number, text: string, color: string, scale = 1): void {
    addPixelText(this, {
      x: rectCenterX(card),
      y: card.top + y,
      text,
      color,
      scale,
      align: 'center',
    });
  }
}
