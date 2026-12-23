import { RAIN_FRAMES } from '../../../src/data/rain.ts';
import { PixelCanvas } from '../../canvas.ts';
import { TRANSPARENT, type SpriteSource } from '../../sprite.ts';

interface RainLayer {
  readonly pixel: string;
  readonly length: number;
  /** 빗줄기 사이 가로 거리 */
  readonly gap: number;
  /** 그림이 한 장 넘어갈 때마다 떨어지는 거리 */
  readonly fall: number;
}

/** 먼 비는 짧고 어둡고 느리게, 가까운 비는 길고 밝고 빠르게 내려야 창밖이 깊어 보인다 */
const LAYERS: readonly RainLayer[] = [
  { pixel: 'N', length: 3, gap: 3, fall: 5 },
  { pixel: 'a', length: 5, gap: 5, fall: 8 },
  { pixel: 'A', length: 7, gap: 13, fall: 10 },
];

/** 배경에서 하늘이 비치는 칸에만 비를 그린다. 그래서 커튼과 창살과 의자 앞으로는 떨어지지 않는다 */
export function drawRain(backdrop: readonly string[], sky: string): SpriteSource[] {
  const width = backdrop[0]?.length ?? 0;
  const height = backdrop.map((row) => row.includes(sky)).lastIndexOf(true) + 1;
  return RAIN_FRAMES.map((frame, step) => {
    const canvas = new PixelCanvas(width, height);
    for (const layer of LAYERS) drawLayer(canvas, { width, height }, layer, step);
    const rows = canvas
      .toRows()
      .map((row, y) =>
        [...row].map((pixel, x) => (backdrop[y]?.[x] === sky ? pixel : TRANSPARENT)).join(''),
      );
    return { name: `stage-rain-${frame}`, outline: false, rows };
  });
}

function drawLayer(
  canvas: PixelCanvas,
  { width, height }: { readonly width: number; readonly height: number },
  { pixel, length, gap, fall }: RainLayer,
  step: number,
): void {
  // 그림을 다 넘기는 동안 떨어진 거리만큼 아래에 다음 빗줄기가 있어야, 처음으로 돌아가도 티가 안 난다
  const period = fall * RAIN_FRAMES.length;
  for (let column = 0; column * gap < width; column++) {
    const x = column * gap;
    // 나란히 떨어지면 줄무늬처럼 보여서 시작 높이를 흩뜨린다
    const start = (column * 19) % period;
    for (let y = start + step * fall - period; y < height; y += period) {
      for (let dot = Math.max(0, y); dot < Math.min(height, y + length); dot++) {
        canvas.rect(x, dot, 1, 1, pixel);
      }
    }
  }
}
