import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import type { ScreenShape } from '../config';
import type { Journey } from '../core/alley/journey';
import { closestFriend, farewellFrom, heartsOf } from '../core/alley/neighbors';
import { ABILITY_IDS, ABILITY_NAMES, STARTING_ABILITIES } from '../data/abilities';
import { FOLK_NAMES } from '../data/alley/cast';
import { LAST_ALLEY_DAY } from '../data/alley/mainStories';
import { FRIEND_IDS } from '../data/alley/neighbors';
import { MENU } from '../data/music/menu';
import { journeyStore } from '../storage/journeyStore';
import { HeartRow } from '../ui/HeartRow';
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
  /** 서 있는 사람들의 가운데와 발끝. 가장 친해진 이웃은 민구 곁에 선다 */
  readonly people: Readonly<Record<'friendX' | 'minguX' | 'saemiX' | 'bottom', number>>;
}

const LAYOUTS: Readonly<Record<ScreenShape, Layout>> = {
  wide: {
    card: { left: 150, top: 58, width: 340, height: 206 },
    people: { friendX: 42, minguX: 96, saemiX: 550, bottom: 262 },
  },
  tall: {
    card: { left: 12, top: 140, width: 336, height: 206 },
    people: { friendX: 118, minguX: 172, saemiX: 240, bottom: 470 },
  },
};
// 카드에 적는 것들의 높이. 카드 위쪽 끝에서부터 잰다
const COINS_Y = 10;
/** 왼쪽에는 민구가 자란 만큼, 오른쪽에는 이웃과 친해진 만큼 적는다 */
const ROWS = { top: 53, step: 20 } as const;
const ABILITY = { left: 40, textX: 62, textY: -1 } as const;
const FRIEND = { left: 204, heartsX: 262, heartsY: 3 } as const;
const FAREWELL_Y = 119;
const NOTE_Y = 143;
const NOTE_LINE_HEIGHT = 18;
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
    const friend = closestFriend(journey);
    for (const [x, key] of [
      [people.friendX, SPRITE_KEYS.alleyPerson(friend, 'stand')],
      [people.minguX, SPRITE_KEYS.mingu('stand')],
      [people.saemiX, SPRITE_KEYS.saemi('laugh')],
    ] as const) {
      this.add.image(x, people.bottom, key).setOrigin(0.5, 1);
    }
    drawPanel(this.add.graphics(), card, 'card');
    this.addCentered(card, COINS_Y, `모은 돈 ${journey.coins}`, TEXT_COLORS.earned, 2);
    this.addAbilities(card, journey);
    this.addFriends(card, journey);
    const farewell = `${FOLK_NAMES[friend]}: "${farewellFrom(journey, friend)}"`;
    this.addCentered(card, FAREWELL_Y, farewell, TEXT_COLORS.normal);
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
      const y = card.top + ROWS.top + index * ROWS.step;
      this.add.image(card.left + ABILITY.left, y, SPRITE_KEYS.abilityIcon(id)).setOrigin(0);
      addPixelText(this, {
        x: card.left + ABILITY.textX,
        y: y + ABILITY.textY,
        text: `${ABILITY_NAMES[id]} ${STARTING_ABILITIES[id]} → ${abilities[id]}`,
        color: TEXT_COLORS.normal,
      });
    });
  }

  private addFriends(card: Rect, journey: Journey): void {
    FRIEND_IDS.forEach((id, index) => {
      const y = card.top + ROWS.top + index * ROWS.step;
      addPixelText(this, {
        x: card.left + FRIEND.left,
        y: y + ABILITY.textY,
        text: FOLK_NAMES[id],
        color: TEXT_COLORS.normal,
      });
      this.add
        .existing(new HeartRow(this, card.left + FRIEND.heartsX, y + FRIEND.heartsY))
        .show(heartsOf(journey, id));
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
