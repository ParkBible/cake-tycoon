import Phaser from 'phaser';
import { bakeProgress, type Oven } from '../../core/oven';
import { PixelText } from '../../ui/PixelText';
import type { Rect } from '../../ui/rect';
import { fillRect } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS, paletteColor } from '../../ui/theme';

// 오븐 그림(art/sprites/kitchen.ts) 안쪽 자리. 오븐 왼쪽 위에서 잰다
/** 시트는 창 안의 쇠 선반에 놓인다 */
const SHEET = { centerX: 44, bottom: 55 } as const;
const PROGRESS_BAR = { left: 10, top: 69, width: 68, height: 6 } as const;
/** 오븐 그림 아래에 붙는 상태 글자 */
const STATUS = { centerX: 44, top: 84 } as const;

const PROGRESS_COLORS: Readonly<Record<Oven['status'], number>> = {
  empty: paletteColor('V'),
  baking: paletteColor('V'),
  done: paletteColor('F'),
  burnt: paletteColor('q'),
};

export interface OvenWarning {
  /** 곧 타니 급히 꺼내야 하는지 */
  readonly isAboutToBurn: boolean;
  /** 깜빡이는 오븐이 지금 붉게 켜질 차례인지 */
  readonly isLit: boolean;
}

/** 오븐, 창 안의 시트, 굽기 진행 막대, 상태 글자 */
export class OvenView extends Phaser.GameObjects.Container {
  private readonly housing: Phaser.GameObjects.Image;
  private readonly sheet: Phaser.GameObjects.Image;
  private readonly progress: Phaser.GameObjects.Graphics;
  private readonly statusText: PixelText;

  constructor(scene: Phaser.Scene, { left, top }: Rect) {
    super(scene, left, top);
    this.housing = new Phaser.GameObjects.Image(scene, 0, 0, SPRITE_KEYS.ovenOff).setOrigin(0);
    this.sheet = new Phaser.GameObjects.Image(
      scene,
      SHEET.centerX,
      SHEET.bottom,
      SPRITE_KEYS.burntSheet,
    ).setOrigin(0.5, 1);
    this.progress = new Phaser.GameObjects.Graphics(scene);
    this.statusText = new PixelText(scene, {
      x: STATUS.centerX,
      y: STATUS.top,
      text: '',
      color: TEXT_COLORS.normal,
      align: 'center',
    });
    this.add([this.housing, this.sheet, this.progress, this.statusText]);
  }

  show(oven: Oven, { isAboutToBurn, isLit }: OvenWarning): void {
    this.housing.setTexture(housingKey(oven, isAboutToBurn && isLit));
    this.sheet.setVisible(oven.status !== 'empty');
    if (oven.status !== 'empty') this.sheet.setTexture(sheetKey(oven));

    this.progress.clear();
    const width = Math.round(PROGRESS_BAR.width * bakeProgress(oven));
    fillRect(this.progress, { ...PROGRESS_BAR, width }, PROGRESS_COLORS[oven.status]);

    this.statusText.setText(statusLabel(oven, isAboutToBurn));
  }
}

function housingKey(oven: Oven, isWarningLit: boolean): string {
  if (isWarningLit) return SPRITE_KEYS.ovenWarning;
  return oven.status === 'empty' ? SPRITE_KEYS.ovenOff : SPRITE_KEYS.ovenOn;
}

function sheetKey(oven: Exclude<Oven, { status: 'empty' }>): string {
  return oven.status === 'burnt' ? SPRITE_KEYS.burntSheet : SPRITE_KEYS.cakeSheet(oven.sheet);
}

function statusLabel(oven: Oven, isAboutToBurn: boolean): string {
  switch (oven.status) {
    case 'empty':
      return '';
    case 'baking':
      return '굽는 중';
    case 'done':
      return isAboutToBurn ? '타기 직전!' : '완성!';
    case 'burnt':
      return '눌러서 버리기';
  }
}
