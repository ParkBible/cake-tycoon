import type Phaser from 'phaser';

/** 색을 빼고 남는 회색에 곱하는 값. 조금 어둡고 푸르스름하게 해서 불 꺼진 밤으로 보이게 한다 */
const GRAY = { red: 0.78, green: 0.77, blue: 0.88 } as const;
/** 눈이 느끼는 밝기대로 색을 회색으로 바꾸는 비율 */
const LUMINANCE = { red: 0.299, green: 0.587, blue: 0.114 } as const;

const grayRow = (strength: number): number[] => [
  LUMINANCE.red * strength,
  LUMINANCE.green * strength,
  LUMINANCE.blue * strength,
  0,
  0,
];

/** 대화창까지 화면 전체의 색을 빼는 필터. 꺼진 채로 돌려준다. 켰다가 다시 끄면 색이 한 번에 돌아온다 */
export function addColorDrain(camera: Phaser.Cameras.Scene2D.Camera): Phaser.Filters.ColorMatrix {
  const drain = camera.filters.internal.addColorMatrix().setActive(false);
  drain.colorMatrix.set([
    ...grayRow(GRAY.red),
    ...grayRow(GRAY.green),
    ...grayRow(GRAY.blue),
    ...[0, 0, 0, 1, 0],
  ]);
  return drain;
}
