import type Phaser from 'phaser';
import { STORY_STAGE_SCALE } from '../../config';
import type { Spot } from '../../core/alley/spots';

/** 누르는 범위와 "!"가 뜨는 높이. top과 bottom은 골목이나 방 안의 좌표 */
export interface TapArea {
  readonly halfWidth: number;
  readonly top: number;
  readonly bottom: number;
  readonly markBottom: number;
}

/** 화면에서 누른 자리에 있는 것. 없으면 그 자리의 골목이나 방 안 좌표를 돌려준다 */
export function tapIn(
  stage: Phaser.GameObjects.Container,
  screen: { readonly x: number; readonly y: number },
  { spots, areaOf }: { readonly spots: readonly Spot[]; readonly areaOf: (spot: Spot) => TapArea },
): Spot | number {
  const x = (screen.x - stage.x) / STORY_STAGE_SCALE;
  const y = (screen.y - stage.y) / STORY_STAGE_SCALE;
  return spotAt(spots, areaOf, { x, y }) ?? x;
}

/** 누른 자리에 있는 것. 겹치면 가운데가 더 가까운 것이고, 없으면 null */
function spotAt(
  spots: readonly Spot[],
  areaOf: (spot: Spot) => TapArea,
  { x, y }: { readonly x: number; readonly y: number },
): Spot | null {
  const [nearest] = spots
    .map((spot) => ({ spot, area: areaOf(spot), distance: Math.abs(spot.x - x) }))
    .filter(({ area, distance }) => {
      return distance <= area.halfWidth && y >= area.top && y <= area.bottom;
    })
    .sort((a, b) => a.distance - b.distance);
  return nearest?.spot ?? null;
}
