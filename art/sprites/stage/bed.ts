import type { Part } from '../../part.ts';
import { PixelCanvas } from '../../canvas.ts';

// 병원 침대. 발치에서 보고 그려서 머리맡 난간은 병실 배경(ward.ts)에, 이불과 발치는 앉은 사람 그림에 들어간다.

const BED_WIDTH = 42;
const FOOT_HEIGHT = 20;

/** 서 있는 사람 조각과 같은 32×48 자리에 놓는다. 침대가 사람보다 넓어서 양옆으로 나온다 */
const PLACE = { left: -5, top: 27 } as const;

/** 앉은 사람은 이불이 허리까지 오고, 누운 사람은 blanketRise만큼 더 끌어올려 덮는다 */
function drawBedFoot(blanketRise: number): Part {
  const canvas = new PixelCanvas(BED_WIDTH, FOOT_HEIGHT + blanketRise);
  // 접어 놓은 흰 이불깃과 하늘색 이불
  canvas
    .roundRect(1, 0, BED_WIDTH - 2, blanketRise + 14, 'B', 2)
    .roundRect(1, 0, BED_WIDTH - 2, 4, 'C', 2)
    .rect(2, 4, BED_WIDTH - 4, 1, 'c');
  for (const x of [7, 31]) {
    canvas.rect(x, blanketRise + 7, 1, 5, 'C').rect(x - 1, blanketRise + 9, 3, 1, 'C');
  }
  // 발치 난간
  canvas
    .rect(0, blanketRise + 12, BED_WIDTH, 5, 'C')
    .rect(0, blanketRise + 16, BED_WIDTH, 1, 'A')
    .rect(0, blanketRise + 17, 3, 3, 'A')
    .rect(BED_WIDTH - 3, blanketRise + 17, 3, 3, 'a');
  return { ...PLACE, top: PLACE.top - blanketRise, rows: canvas.toRows() };
}

export const BED_FOOT = drawBedFoot(0);
/** 턱밑까지 이불을 덮은 침대 */
export const BED_FOOT_TUCKED_IN = drawBedFoot(10);
