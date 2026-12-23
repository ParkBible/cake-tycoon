import type { Part } from '../../part.ts';
import { block, bothSides, centered } from '../../portrait.ts';

/** 옷깃 두 가닥이 만나는 자리까지 비스듬히 내려온다. 오른쪽은 뒤집어서 쓴다 */
const COLLAR_ROWS = [
  'MM..........',
  '.MM.........',
  '..MM........',
  '...MM.......',
  '....MM......',
  '.....MM.....',
  '......MM....',
  '.......MM...',
  '........MM..',
  '.........MM.',
  '..........MM',
];

export interface GownShape {
  readonly top: number;
  readonly shoulders: readonly number[];
  /** 왼쪽 줄무늬 자리. 오른쪽에도 똑같이 들어간다 */
  readonly stripeLefts: readonly number[];
  /** 옷깃이 만나는 높이 */
  readonly collarBottom: number;
}

/** 병원에서 준 환자복. 민구와 다온이 같은 옷을 몸에 맞게 입는다 */
export function gown({ top, shoulders, stripeLefts, collarBottom }: GownShape): readonly Part[] {
  const stripeTop = top + 6;
  const bottom = top + shoulders.length;
  const collarRows = COLLAR_ROWS.slice(-(collarBottom - top));
  return [
    centered('C', top, shoulders),
    ...stripeLefts.flatMap((left) => bothSides(block('M', left, stripeTop, 2, bottom - stripeTop))),
    ...bothSides({ left: 20, top: collarBottom - collarRows.length, rows: collarRows }),
    block('M', 31, collarBottom, 2, bottom - collarBottom),
  ];
}
