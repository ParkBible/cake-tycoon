import type Phaser from 'phaser';
import { addButtonColumn, type TextButton } from '../../ui/TextButton';
import { screenSizeOf } from '../../ui/screen';
import type { AlleyLayout } from './layout';
import type { Overlay } from './overlay';

const BUTTON = { height: 34, gap: 8 } as const;

/** 어떻게 할지 고르는 버튼들 */
export class ChoiceOverlay implements Overlay {
  private readonly buttons: readonly TextButton[];

  constructor(
    scene: Phaser.Scene,
    { choices: { bottom, width } }: AlleyLayout,
    labels: readonly string[],
    onChoose: (index: number) => void,
  ) {
    const top = bottom + BUTTON.gap - labels.length * (BUTTON.height + BUTTON.gap);
    this.buttons = addButtonColumn(
      scene,
      { ...BUTTON, top, width, centerX: screenSizeOf(scene).width / 2 },
      labels.map((label, index) => ({ label, onPress: () => onChoose(index) })),
    );
  }

  update(): void {
    // 누를 때까지 기다린다
  }

  destroy(): void {
    for (const button of this.buttons) button.destroy();
  }
}
