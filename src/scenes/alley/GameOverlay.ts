import type Phaser from 'phaser';
import type { Activity } from '../../core/alley/stroll';
import { GAME_HINTS } from '../../data/alley/games';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { addPressAnywhere } from '../../ui/pressAnywhere';
import type { Rect } from '../../ui/rect';
import { drawPanel, fillRect } from '../../ui/shapes';
import { TEXT_COLORS, paletteColor } from '../../ui/theme';
import type { Overlay } from './overlay';

export type GameActivity = Extract<Activity, { readonly kind: 'push' | 'timing' | 'run' }>;

/** 달리는 동안에는 길이 잘 보여야 해서 말만 적는다 */
const PANEL_HEIGHTS: Readonly<Record<GameActivity['kind'], number>> = {
  push: 66,
  timing: 78,
  run: 32,
};
const HINT_Y = 9;
/** 힘이 차거나 바늘이 오가는 막대. 판 위쪽 끝에서부터 잰다 */
const GAUGE = { marginX: 24, top: 34, height: 18 } as const;
const NEEDLE = { width: 4, overhang: 4 } as const;
/** 맞힌 횟수를 알려 주는 점 */
const DOT = { size: 6, gap: 6, top: 62 } as const;
const COLORS = {
  empty: paletteColor('c'),
  power: paletteColor('p'),
  target: paletteColor('V'),
  needle: paletteColor('q'),
  hit: paletteColor('q'),
  left: paletteColor('P'),
} as const;

/** 동네 일을 하는 짧은 놀이. 화면 아무 데나 누르면 된다 */
export class GameOverlay implements Overlay {
  private readonly panel: Phaser.GameObjects.Graphics;
  private readonly gauge: Phaser.GameObjects.Graphics;
  private readonly hint: PixelText;
  private readonly stopPress: () => void;
  private readonly bar: Rect;
  private readonly centerX: number;

  constructor(
    scene: Phaser.Scene,
    private readonly place: Pick<Rect, 'left' | 'top' | 'width'>,
    private readonly activity: GameActivity,
    onPress: () => void,
  ) {
    this.centerX = place.left + place.width / 2;
    this.stopPress = addPressAnywhere(scene, onPress);
    this.panel = scene.add.graphics();
    drawPanel(this.panel, { ...place, height: PANEL_HEIGHTS[activity.kind] }, 'card');
    this.hint = addPixelText(scene, {
      x: this.centerX,
      y: place.top + HINT_Y,
      text: GAME_HINTS[activity.kind],
      color: TEXT_COLORS.normal,
      align: 'center',
    });
    this.gauge = scene.add.graphics();
    this.bar = {
      left: place.left + GAUGE.marginX,
      top: place.top + GAUGE.top,
      width: place.width - GAUGE.marginX * 2,
      height: GAUGE.height,
    };
  }

  update(): void {
    const { activity, bar, gauge } = this;
    gauge.clear();
    if (activity.kind === 'run') return;
    fillRect(gauge, bar, COLORS.empty);
    if (activity.kind === 'push') {
      const width = Math.round(bar.width * activity.game.progress);
      fillRect(gauge, { ...bar, width }, COLORS.power);
      return;
    }
    const { needle, target, hitCount, goalCount } = activity.game;
    if (target) {
      const width = Math.round(bar.width * target.width);
      const left = Math.round(bar.left + bar.width * target.center - width / 2);
      fillRect(gauge, { ...bar, left, width }, COLORS.target);
    }
    const needleX = bar.left + Math.round(bar.width * needle - NEEDLE.width / 2);
    fillRect(
      gauge,
      {
        left: needleX,
        top: bar.top - NEEDLE.overhang,
        width: NEEDLE.width,
        height: bar.height + NEEDLE.overhang * 2,
      },
      COLORS.needle,
    );
    this.drawDots(hitCount, goalCount);
  }

  destroy(): void {
    this.stopPress();
    for (const part of [this.panel, this.gauge, this.hint]) part.destroy();
  }

  private drawDots(hitCount: number, goalCount: number): void {
    const step = DOT.size + DOT.gap;
    const left = Math.round(this.centerX - (step * goalCount - DOT.gap) / 2);
    for (let index = 0; index < goalCount; index++) {
      const dot: Rect = {
        left: left + index * step,
        top: this.place.top + DOT.top,
        width: DOT.size,
        height: DOT.size,
      };
      fillRect(this.gauge, dot, index < hitCount ? COLORS.hit : COLORS.left);
    }
  }
}
