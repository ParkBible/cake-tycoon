import type { Layer } from './mini.ts';
import { Painter } from './painter.ts';
import { TRANSPARENT } from './sprite.ts';
import { STANDING } from './standing.ts';

// 큰 그림의 자세. 정면으로 반듯하게 그린 몸과 머리를 조금씩 비스듬히 밀어, 차렷한 것처럼 보이지 않게 한다.
// 한 칸씩 계단처럼 밀기만 하므로 색이 섞이거나 뭉개지지 않는다.

const CX = STANDING.centerX;

export interface Stance {
  /** 윗몸이 쏠리는 칸 수. +면 화면 오른쪽. 도화지 아래쪽인 골반은 제자리다 */
  readonly lean: number;
  /** 한쪽 어깨가 처지는 칸 수. +면 화면 오른쪽 어깨가 내려가고 왼쪽이 그만큼 올라간다 */
  readonly slope: number;
  /** 고개가 기우는 쪽. 1이면 화면 오른쪽 */
  readonly tilt: -1 | 0 | 1;
  /** 고개를 숙이는 칸 수 */
  readonly bow?: number;
}

/** 목이 시작되는 높이. 여기서 윗몸이 가장 많이 쏠린다 */
const NECK_Y = 50;
/** 가운데에서 어깨까지. 그 바깥은 똑같이 움직여서 벌린 손이 갈라지지 않는다 */
const SHOULDER_X = 20;
/** 입의 너비의 반. 기운 쪽은 입 바깥부터 한 칸 내려서, 입은 끊기지 않고 두 눈의 높이가 달라진다. 이보다 안쪽에서 시작하는 눈썹은 끝이 한 칸 꺾인다 */
const MOUTH_X = 4;
/** 이 줄보다 위는 기운 쪽으로 한 칸씩 더 민다. 눈과 눈썹은 끊기지 않게 피한다 */
const TILT_ROWS = [23, 10] as const;

/** 반듯하게 그린 그림의 칸마다 옮길 만큼을 정해 p에 얹는다 */
const drawMoved = (
  p: Painter,
  layers: readonly Layer[],
  moveX: (y: number) => number,
  moveY: (x: number) => number,
): void => {
  const upright = new Painter(STANDING.width, STANDING.height);
  for (const layer of layers) layer(upright);
  for (let y = 0; y < STANDING.height; y += 1) {
    for (let x = 0; x < STANDING.width; x += 1) {
      const fromX = x - Math.round(moveX(y));
      // 어깨를 올린 쪽도 도화지 맨 아래에 빈 줄이 생기지 않게 마지막 줄을 늘인다
      const fromY = Math.min(STANDING.height - 1, y - Math.round(moveY(fromX)));
      const pixel = upright.get(fromX, fromY);
      if (pixel !== TRANSPARENT) p.set(x, y, pixel);
    }
  }
};

/** front는 얼굴보다 앞에 오지만 몸과 같이 움직이는 것. 글러브가 그렇다 */
export const posed =
  (
    { lean, slope, tilt, bow = 0 }: Stance,
    body: readonly Layer[],
    head: readonly Layer[],
    front: readonly Layer[] = [],
  ): Layer =>
  (p) => {
    const sway = (y: number): number =>
      lean * Math.min(1, (STANDING.height - y) / (STANDING.height - NECK_Y));
    const droop = (x: number): number => slope * Math.max(-1, Math.min(1, (x - CX) / SHOULDER_X));
    drawMoved(p, body, sway, droop);
    drawMoved(
      p,
      head,
      (y) => lean + tilt * TILT_ROWS.filter((row) => y < row).length,
      (x) => bow + ((x - CX + 0.5) * tilt > MOUTH_X ? 1 : 0),
    );
    drawMoved(p, front, sway, droop);
  };
