import { expandRect, type Rect } from './rect';

// 네 귀퉁이를 계단처럼 깎은 네모를 겹치지 않는 네모들로 나눈다. 그림의 PixelCanvas.roundRect와 같은 모양이다

/** 속이 찬 둥근 네모 */
export function roundRectSpans(rect: Rect, corner: number): Rect[] {
  const { left, top, width, height } = rect;
  const spans: Rect[] = [];
  for (let row = 0; row < corner; row++) {
    const inset = corner - row;
    const span = { left: left + inset, width: width - inset * 2, height: 1 };
    spans.push({ ...span, top: top + row }, { ...span, top: top + height - 1 - row });
  }
  spans.push({ left, top: top + corner, width, height: height - corner * 2 });
  return spans;
}

/** 둥근 네모의 1px 테두리 */
export function roundRingSpans(rect: Rect, corner: number): Rect[] {
  const { left, top, width, height } = rect;
  const right = left + width - 1;
  const bottom = top + height - 1;
  const spans: Rect[] = [
    { left: left + corner, top, width: width - corner * 2, height: 1 },
    { left: left + corner, top: bottom, width: width - corner * 2, height: 1 },
    { left, top: top + corner, width: 1, height: height - corner * 2 },
    { left: right, top: top + corner, width: 1, height: height - corner * 2 },
  ];
  for (let row = 1; row < corner; row++) {
    const inset = corner - row;
    for (const x of [left + inset, right - inset]) {
      for (const y of [top + row, bottom - row])
        spans.push({ left: x, top: y, width: 1, height: 1 });
    }
  }
  return spans;
}

/** 네모의 맨 바깥 줄부터 바깥으로 thickness겹 두른 테두리. 겹마다 귀퉁이를 1px씩 더 깎아야 사이가 비지 않는다 */
export function roundFrameSpans(rect: Rect, corner: number, thickness: number): Rect[] {
  return Array.from({ length: thickness }, (_, layer) =>
    roundRingSpans(expandRect(rect, { horizontal: layer, vertical: layer }), corner + layer),
  ).flat();
}
