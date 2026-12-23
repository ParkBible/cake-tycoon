import type { PixelCanvas } from '../../canvas.ts';

export interface ConeRoof {
  readonly centerX: number;
  /** 뾰족한 끝 */
  readonly top: number;
  readonly bottom: number;
  /** 가운데 칸에서 처마 끝까지 */
  readonly halfWidth: number;
}

/** 공주풍 탑에 얹는 분홍 뾰족지붕. 빛이 왼쪽에서 들어 오른쪽이 어둡다 */
export function drawConeRoof(
  canvas: PixelCanvas,
  { centerX, top, bottom, halfWidth }: ConeRoof,
): void {
  for (let y = top; y < bottom; y++) {
    const half = Math.round(((y - top) / (bottom - top)) * halfWidth);
    const shadeLeft = Math.ceil(half / 2);
    canvas.rect(centerX - half, y, half * 2 + 1, 1, 'p');
    if (half > 0) canvas.rect(centerX + shadeLeft, y, half - shadeLeft + 1, 1, 'O');
  }
}
