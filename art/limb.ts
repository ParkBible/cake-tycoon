import { shadeOf } from './hair.ts';
import { both, type Mask } from './mask.ts';
import type { Painter } from './painter.ts';
import { tone, type Material, type Tone } from './ramps.ts';

// 팔을 칠하는 붓. 작은 사람과 큰 그림이 같이 쓴다.
// 조각마다 짙은 선을 두르면 끼워 맞춘 로봇 관절처럼 보인다. 바깥선은 silhouette()이 둘러 주니
// 몸과 맞닿은 안쪽에는 옅은 주름만 남긴다.

const CREASES = { 0: 0, 1: 0, 2: 1, 3: 2, 4: 3 } as const satisfies Readonly<Record<Tone, Tone>>;
/** 몸 앞에 놓인 팔의 가장자리 색. 바탕보다 한 단계만 어둡다 */
export const creaseOf = (base: Tone): Tone => CREASES[base];

/** 몸통에서 이어져 나온 팔이나 소매. shoulder 안에는 선을 긋지 않아서 옷이 끊기지 않는다 */
export function drawLimb(
  p: Painter,
  limb: Mask,
  shoulder: Mask,
  {
    material,
    base,
    shadeWidth,
  }: { readonly material: Material; readonly base: Tone; readonly shadeWidth: number },
): void {
  p.cel(limb, material, { base, line: creaseOf(base), shade: shadeOf(limb, shadeWidth) });
  p.fill(both(limb, shoulder), tone(material, base));
}
