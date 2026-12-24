import type Phaser from 'phaser';
import type { Journey } from '../../core/alley/journey';
import { ABILITY_IDS } from '../../data/abilities';
import { ERRANDS_PER_MORNING } from '../../data/alley/errands';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import type { Rect } from '../../ui/rect';
import { drawPanel } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS } from '../../ui/theme';

const PADDING_X = 10;
const DAY_Y = 7;
const SUN = { right: 8, top: 7, step: 17 } as const;
const ABILITY = { top: 26, step: 52, textGap: 18, textY: 25 } as const;

/** 왼쪽 위에 오늘이 며칠인지, 해가 얼마나 떴는지, 능력치가 얼마인지 적는다 */
export class StatusView {
  private readonly suns: readonly Phaser.GameObjects.Image[];
  private readonly levels: readonly PixelText[];

  constructor(scene: Phaser.Scene, { left, top, width, height }: Rect, journey: Journey) {
    drawPanel(scene.add.graphics(), { left, top, width, height }, 'card');
    addPixelText(scene, {
      x: left + PADDING_X,
      y: top + DAY_Y,
      text: `${journey.day}일차 아침`,
      color: TEXT_COLORS.accent,
    });
    const sunsLeft = left + width - SUN.right - SUN.step * ERRANDS_PER_MORNING;
    this.suns = Array.from({ length: ERRANDS_PER_MORNING }, (_, index) =>
      scene.add.image(sunsLeft + index * SUN.step, top + SUN.top, SPRITE_KEYS.sunDown).setOrigin(0),
    );
    this.levels = ABILITY_IDS.map((id, index) => {
      const x = left + PADDING_X + index * ABILITY.step;
      scene.add.image(x, top + ABILITY.top, SPRITE_KEYS.abilityIcon(id)).setOrigin(0);
      return addPixelText(scene, {
        x: x + ABILITY.textGap,
        y: top + ABILITY.textY,
        text: '',
        color: TEXT_COLORS.normal,
      });
    });
    this.render(journey);
  }

  /** 하나 도울 때마다 해가 하나씩 떠오른다 */
  render({ morning, abilities }: Journey): void {
    this.suns.forEach((sun, index) =>
      sun.setTexture(index < morning.errands.length ? SPRITE_KEYS.sunUp : SPRITE_KEYS.sunDown),
    );
    this.levels.forEach((label, index) => {
      const id = ABILITY_IDS[index];
      if (id) label.setText(`${abilities[id]}`);
    });
  }
}
