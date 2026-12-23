import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { changeSoundLevel, MAX_SOUND_LEVEL, type SoundChannel } from '../core/soundSettings';
import { settingsStore } from '../storage/settingsStore';
import { addPixelText } from '../ui/PixelText';
import { TextButton, addButtonRow } from '../ui/TextButton';
import { MENU_BUTTON } from '../ui/menuButtons';
import { rectCenterX, type Rect } from '../ui/rect';
import { screenSizeOf } from '../ui/screen';
import { drawPanel, fillRect } from '../ui/shapes';
import { centeredTextY } from '../ui/textLayout';
import { TEXT_COLORS, paletteColor } from '../ui/theme';
import { closeSoundSettings, goToTitle, readOpener } from './navigation';

// 멈춰 둔 화면 한가운데에 카드 하나를 띄운다. 나머지 자리는 모두 카드의 왼쪽 위에서부터 잰다
const SHADE = { color: paletteColor('K'), alpha: 0.6 } as const;
const CARD = { width: 284, height: 192 } as const;
const TITLE = { y: 14, scale: 2 } as const;
const ROW = { top: 52, height: 40 } as const;
const LABEL_X = 24;
const STEP_BUTTON = { width: 32, height: 28 } as const;
const STEP_HIT_PADDING = {
  horizontal: 6,
  vertical: (ROW.height - STEP_BUTTON.height) / 2,
} as const;
const MINUS_LEFT = 84;
const PLUS_LEFT = 226;
/** 지금 크기를 보여 주는 네모. 켜진 칸만 진하다 */
const PIP = {
  left: 128,
  size: 14,
  gap: 4,
  onColor: paletteColor('O'),
  offColor: paletteColor('c'),
} as const;
const BUTTONS_TOP = 142;

const ROWS: readonly { readonly channel: SoundChannel; readonly label: string }[] = [
  { channel: 'music', label: '배경음' },
  { channel: 'sfx', label: '효과음' },
];

/** 배경음과 효과음 크기를 따로 고르는 화면. 스피커 버튼(soundButton.ts)이 있는 화면에서 연다 */
export class SoundSettingsScene extends Phaser.Scene {
  private opener: string | null = null;
  private card: Rect = { ...CARD, left: 0, top: 0 };

  constructor() {
    super('SoundSettings');
  }

  init(data: unknown): void {
    this.opener = readOpener(data);
  }

  create(): void {
    const { width, height } = screenSizeOf(this);
    const left = (width - CARD.width) / 2;
    const top = (height - CARD.height) / 2;
    this.card = { ...CARD, left, top };
    this.add.rectangle(0, 0, width, height, SHADE.color, SHADE.alpha).setOrigin(0);
    drawPanel(this.add.graphics(), this.card, 'card');
    addPixelText(this, {
      x: rectCenterX(this.card),
      y: top + TITLE.y,
      text: '소리 크기',
      color: TEXT_COLORS.accent,
      scale: TITLE.scale,
      align: 'center',
    });
    ROWS.forEach(({ channel, label }, index) =>
      this.addRow(channel, label, top + ROW.top + index * ROW.height),
    );
    addButtonRow(this, { ...MENU_BUTTON, top: top + BUTTONS_TOP }, [
      { label: '닫기', onPress: () => this.close(), isPrimary: true },
    ]);
  }

  private addRow(channel: SoundChannel, label: string, top: number): void {
    const { left } = this.card;
    const y = centeredTextY(top, ROW.height);
    addPixelText(this, { x: left + LABEL_X, y, text: label, color: TEXT_COLORS.normal });
    const pips = this.add.graphics();
    const change = (steps: number) => {
      const next = changeSoundLevel(settingsStore.sound, channel, steps);
      settingsStore.saveSound(next);
      gameAudio.setVolumes(next);
      refresh();
    };
    const minus = this.addStepButton('-', left + MINUS_LEFT, top, () => change(-1));
    const plus = this.addStepButton('+', left + PLUS_LEFT, top, () => change(1));
    const refresh = () => {
      const level = settingsStore.sound[channel];
      drawPips(pips, { left: left + PIP.left, rowTop: top }, level);
      minus.setDimmed(level === 0);
      plus.setDimmed(level === MAX_SOUND_LEVEL);
    };
    refresh();
  }

  private addStepButton(
    label: string,
    left: number,
    rowTop: number,
    onPress: () => void,
  ): TextButton {
    const rect: Rect = { ...STEP_BUTTON, left, top: rowTop + STEP_HIT_PADDING.vertical };
    return this.add.existing(
      new TextButton(this, { rect, label, onPress, hitPadding: STEP_HIT_PADDING }),
    );
  }

  /** 주소로 바로 열어서 돌아갈 화면이 없으면 타이틀로 간다 */
  private close(): void {
    if (this.opener === null) goToTitle(this);
    else closeSoundSettings(this, this.opener);
  }
}

function drawPips(
  g: Phaser.GameObjects.Graphics,
  { left, rowTop }: { readonly left: number; readonly rowTop: number },
  level: number,
): void {
  const { size, gap, onColor, offColor } = PIP;
  const top = rowTop + (ROW.height - size) / 2;
  g.clear();
  for (let index = 0; index < MAX_SOUND_LEVEL; index++) {
    const rect: Rect = { left: left + index * (size + gap), top, width: size, height: size };
    fillRect(g, rect, index < level ? onColor : offColor);
  }
}
