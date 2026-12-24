import { FOLK_MOODS, type FolkMood } from '../../../src/data/alley/cast.ts';
import { shadeOf } from '../../hair.ts';
import { both, box, ellipse, shifted, union, without, type Mask, type Point } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import type { Material, Tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import { STANDING, drawParting, drawStanding, pair, strand, symmetric } from '../../standing.ts';

// 골목 사람들의 큰 그림이 같이 쓰는 몸과 얼굴

const CX = STANDING.centerX;

/** 표정만 갈아 끼우는 큰 그림 한 사람 */
export interface Folk {
  /** 표정보다 뒤에 그리는 몸과 얼굴 */
  readonly behind: readonly Layer[];
  readonly moods: Readonly<Record<FolkMood, readonly Layer[]>>;
  /** 표정 위에 얹는 머리카락과 안경 */
  readonly front: readonly Layer[];
}
export const folkStandings = (id: string, { behind, moods, front }: Folk): SpriteSource[] =>
  FOLK_MOODS.map((mood) =>
    drawStanding(`standing-${id}-${mood}`, [...behind, ...moods[mood], ...front]),
  );

export const NECK: Layer = (p) =>
  void p.cel(symmetric([4, 44], [4, 54], [3, 57]), 'skin', { base: 2, line: 1 });

const FACE = symmetric([12, 18], [16, 27], [16, 36], [13, 42], [7, 46], [1, 47.6]);
/** hairline은 머리카락이나 모자가 끝나는 높이. 그 아래까지 그늘이 진다 */
export const face =
  (hairline: number): Layer =>
  (p) =>
    void p.cel(FACE, 'skin', { line: 1, shade: box(0, 0, STANDING.width, hairline + 2) });
export const EARS: Layer = (p) => {
  for (const ear of pair(ellipse(CX - 16.4, 35, 3, 4))) p.cel(ear, 'skin', { line: 1 });
};

/** 어깨에서 대화창 아래까지 곧게 내린 팔과 몸통. half는 어깨너비의 반 */
export const clothed =
  (material: Material, half: number, base: Tone = 3): Layer =>
  (p) => {
    const body = symmetric([6, 50], [half - 3, 53], [half, 60], [half - 1, 98], [8, 100]);
    p.cel(body, material, { base, line: 1, shade: shadeOf(body, 3) });
    for (const side of [-1, 1]) {
      const sleeve = strand(
        [(half - 3) * side, 58, 4.6],
        [(half + 2) * side, 70, 5],
        [(half + 2.6) * side, 98, 4.6],
      );
      p.cel(sleeve, material, { base, line: 1, shade: shadeOf(sleeve, 2) });
    }
  };

/** 머리를 둥글게 감싸는 윤기 */
const shineOn = (mask: Mask, dome: Mask): Mask =>
  both(
    mask,
    without(
      without(dome, shifted(dome, 0, 3)),
      union(box(CX - 5, 0, 2, 40), box(CX + 8, 0, 2, 40)),
    ),
  );

export type Parting = readonly [tip: Point, middle: Point, root: Point];
export const cap =
  (mask: Mask, hair: Material, dome: Mask, partings: readonly Parting[], base: Tone = 3): Layer =>
  (p) => {
    p.cel(mask, hair, { base, line: 1, shade: shadeOf(mask, 1.6) });
    p.tint(shineOn(mask, dome), 1);
    for (const points of partings) drawParting(p, hair, ...points);
  };
