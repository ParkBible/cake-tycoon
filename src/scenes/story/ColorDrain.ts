import type Phaser from 'phaser';
import type { DrainPace } from '../../data/story';

/** 색을 빼고 남는 회색에 곱하는 값. 조금 어둡고 푸르스름하게 해서 불 꺼진 밤으로 보이게 한다 */
const GRAY = { red: 0.78, green: 0.77, blue: 0.88 } as const;
/** 눈이 느끼는 밝기대로 색을 회색으로 바꾸는 비율 */
const LUMINANCE = { red: 0.299, green: 0.587, blue: 0.114 } as const;
/** 색이 다 빠지기까지. 처음 두세 줄을 읽는 동안 어느새 회색이 되어 있을 만큼 천천히 뺀다 */
const DRAIN_MS = 5000;

const grayRow = (strength: number): number[] => [
  LUMINANCE.red * strength,
  LUMINANCE.green * strength,
  LUMINANCE.blue * strength,
  0,
  0,
];

/** 대화창까지 화면 전체의 색을 빼는 필터 */
export class ColorDrain {
  private readonly filter: Phaser.Filters.ColorMatrix;

  constructor(private readonly scene: Phaser.Scene) {
    this.filter = scene.cameras.main.filters.internal.addColorMatrix().setActive(false);
    this.filter.colorMatrix.set([
      ...grayRow(GRAY.red),
      ...grayRow(GRAY.green),
      ...grayRow(GRAY.blue),
      ...[0, 0, 0, 1, 0],
    ]);
  }

  /** 색을 뺀다. pace가 없으면 뺐던 색이 한 번에 돌아온다 */
  show(pace: DrainPace | undefined): void {
    const { colorMatrix } = this.filter;
    this.scene.tweens.killTweensOf(colorMatrix);
    this.filter.setActive(pace !== undefined);
    // alpha는 원래 색과 회색을 섞는 비율이다. 0이면 원래 색, 1이면 회색
    colorMatrix.alpha = pace === 'instant' ? 1 : 0;
    if (pace === 'slow') {
      this.scene.tweens.add({ targets: colorMatrix, alpha: 1, duration: DRAIN_MS });
    }
  }
}
