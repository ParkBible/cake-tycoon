import { PixelCanvas } from './canvas.ts';
import { TRANSPARENT } from './sprite.ts';

/** 글자의 획이 지나는 칸. 색이 아니라 자리 표시라서 frost가 색을 정해 준다 */
export const STROKE = '#';

export interface FrostingColors {
  readonly body: string;
  /** 오른쪽 끝과 아래쪽 끝 */
  readonly shade: string;
  /** 위에서 흘러내리는 크림 */
  readonly cream: string;
}

export const PINK_FROSTING: FrostingColors = { body: 'p', shade: 'O', cream: 'C' };

/** 획을 긋는 도화지. 다 그은 뒤에 frost로 칠한다 */
export class StrokeCanvas extends PixelCanvas {
  /** 모서리를 살짝 깎은 막대 */
  bar(x: number, y: number, width: number, height: number): this {
    return this.roundRect(x, y, width, height, STROKE, 1);
  }
}

/** 크림이 흘러내린 길이. 왼쪽부터 한 칸씩 이 순서를 되풀이한다 */
const DRIP_LENGTHS = [2, 2, 3, 4, 4, 3, 2, 2, 3, 3, 2] as const;
/** 크림 밑에 케이크가 적어도 이만큼은 보여야 크림이 얹힌 것처럼 보인다 */
const MIN_BODY_HEIGHT = 2;

/**
 * 획만 그린 글자를 케이크처럼 칠한다. 획마다 위쪽에 크림을 얹고 오른쪽과 아래에 그늘을 넣는다.
 * creamHeight를 주면 그림 위쪽 그만큼에만 크림을 얹는다
 */
export function frost(
  strokes: readonly string[],
  { body, shade, cream }: FrostingColors,
  creamHeight = strokes.length,
): string[] {
  const isStroke = (x: number, y: number): boolean => strokes[y]?.[x] === STROKE;

  return strokes.map((row, y) =>
    [...row]
      .map((_, x) => {
        if (!isStroke(x, y)) return TRANSPARENT;
        let above = 0;
        while (isStroke(x, y - above - 1)) above++;
        let below = 0;
        while (isStroke(x, y + below + 1)) below++;
        const height = above + 1 + below;
        const drip = DRIP_LENGTHS[x % DRIP_LENGTHS.length] ?? 0;
        if (y < creamHeight && above < Math.min(drip, height - MIN_BODY_HEIGHT)) return cream;
        return below === 0 || !isStroke(x + 1, y) ? shade : body;
      })
      .join(''),
  );
}
