import type { Part } from '../../part.ts';
import { PixelCanvas } from '../../canvas.ts';

// 병원 침대. 발치에서 보고 그려서 머리맡 난간은 병실 배경(ward.ts)에, 이불과 발치는 앉은 사람 그림에 들어간다.

const BED_WIDTH = 42;
const FOOT_HEIGHT = 20;

function drawBedFoot(): string[] {
  const canvas = new PixelCanvas(BED_WIDTH, FOOT_HEIGHT);
  // 접어 놓은 흰 이불깃과 하늘색 이불
  canvas
    .roundRect(1, 0, BED_WIDTH - 2, 14, 'B', 2)
    .roundRect(1, 0, BED_WIDTH - 2, 4, 'C', 2)
    .rect(2, 4, BED_WIDTH - 4, 1, 'c');
  for (const x of [7, 31]) canvas.rect(x, 7, 1, 5, 'C').rect(x - 1, 9, 3, 1, 'C');
  // 발치 난간
  canvas
    .rect(0, 12, BED_WIDTH, 5, 'C')
    .rect(0, 16, BED_WIDTH, 1, 'A')
    .rect(0, 17, 3, 3, 'A')
    .rect(BED_WIDTH - 3, 17, 3, 3, 'a');
  return canvas.toRows();
}

/** 서 있는 사람 조각과 같은 32×48 자리에 놓는다. 침대가 사람보다 넓어서 양옆으로 나온다 */
export const BED_FOOT: readonly Part[] = [{ left: -5, top: 27, rows: drawBedFoot() }];
