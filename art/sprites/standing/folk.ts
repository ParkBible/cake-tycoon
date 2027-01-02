import { FOLK_MOODS, type FolkMood } from '../../../src/data/alley/cast.ts';
import { shadeOf } from '../../hair.ts';
import { both, box, ellipse, shifted, union, without, type Mask, type Point } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import type { Material, Tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import { STANDING, drawParting, drawStanding, pair, symmetric } from '../../standing.ts';

// 골목 사람들의 큰 그림이 같이 쓰는 얼굴. 몸은 bust.ts에 있다

const CX = STANDING.centerX;

/** 표정만 갈아 끼우는 큰 그림 한 사람 */
export interface Folk {
  /** 표정보다 뒤에 그리는 몸과 얼굴 */
  readonly behind: readonly Layer[];
  readonly moods: Readonly<Record<FolkMood, readonly Layer[]>>;
  /** 기분에 따라 달라지는 팔. 몸과 얼굴 위에 그린다 */
  readonly arms: Readonly<Record<FolkMood, readonly Layer[]>>;
  /** 표정 위에 얹는 머리카락과 안경 */
  readonly front: readonly Layer[];
}
export const folkStandings = (id: string, { behind, arms, moods, front }: Folk): SpriteSource[] =>
  FOLK_MOODS.map((mood) =>
    drawStanding(`standing-${id}-${mood}`, [...behind, ...arms[mood], ...moods[mood], ...front]),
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
