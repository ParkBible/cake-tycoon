import type { Palette } from './sprite.ts';

// 소재마다 정해 둔 색 단계. 어두운 것부터 [선, 짙은 그늘, 그늘, 바탕, 빛]이다.
// 크림색, 로즈핑크, 세이지그린, 캐러멜색을 중심에 두고, 그늘로 갈수록 보랏빛으로 기울인다.

const RAMP_COLORS = {
  cream: ['#a8727c', '#d9a9a4', '#f3d5c5', '#feefdd', '#fffaf0'],
  rose: ['#ad4a6c', '#d96c88', '#f396a8', '#ffc0c8', '#ffe1e0'],
  berry: ['#6e2f50', '#9c4263', '#c45f7b', '#e58496', '#f9b3b4'],
  sage: ['#4a6f70', '#66958a', '#8cbb9f', '#b7d9b5', '#dcefcb'],
  leaf: ['#45685a', '#5f8f62', '#86b46c', '#b2d381', '#dcebaa'],
  caramel: ['#7d4450', '#ab6250', '#d18a58', '#efb375', '#fddba2'],
  hazel: ['#87484f', '#b06c5a', '#d0926c', '#e8b688', '#f9dcb0'],
  choco: ['#4b2a3a', '#6d3f47', '#8d5a55', '#ad7a69', '#cfa287'],
  gold: ['#9a5c44', '#cd8a48', '#efb458', '#fdd781', '#fff0b8'],
  skin: ['#b8636b', '#ea9a8c', '#ffc6b2', '#ffe5d3', '#fff4e8'],
  night: ['#2b203c', '#3a2d4f', '#4d3e66', '#68567f', '#9582a6'],
  navy: ['#35365f', '#484d7f', '#6270a6', '#8395c8', '#b1c0e4'],
  silver: ['#77698a', '#a194b0', '#c5bbcc', '#e4dde4', '#faf6f4'],
  lilac: ['#67528a', '#8f78b3', '#b19dd0', '#d2c3e8', '#eee4f6'],
  red: ['#86304f', '#bb4459', '#e3655f', '#f99282', '#ffc7ab'],
  blueberry: ['#443c74', '#5e5599', '#8279bd', '#aba4da', '#d6d2f0'],
  amber: ['#54293a', '#87454a', '#bd7050', '#eca866', '#ffdf9f'],
  stone: ['#8b767a', '#aa9490', '#c6b0a4', '#dcc9b8', '#ecdfcc'],
  haze: ['#9c8fa5', '#b0a3b3', '#c4b7c0', '#d6cacb', '#e6dcd6'],
  sky: ['#6f9dbd', '#94c0d6', '#b8dbe4', '#d6ecec', '#f2f8f0'],
} as const satisfies Readonly<Record<string, readonly [string, string, string, string, string]>>;

export type Material = keyof typeof RAMP_COLORS;

/** 0은 이웃한 물건과 나누는 선, 1은 짙은 그늘, 2는 그늘, 3은 바탕, 4는 빛 */
export type Tone = 0 | 1 | 2 | 3 | 4;

/** 사람과 물건의 바깥선. 새까만 색 대신 채도가 낮은 짙은 자주갈색 */
export const LINE = 'ⓛ';
/** 빛을 받는 왼쪽과 위쪽 바깥선 */
export const SOFT_LINE = 'ⓢ';
/** 발밑 그림자. 어떤 바닥에 놓아도 어울리게 이것만 반투명이다 */
export const GROUND_SHADOW = 'ⓖ';

const FIRST_CODE = 0x3400;
const TONES_PER_RAMP = 5;
const MATERIALS = Object.keys(RAMP_COLORS);

const pixelAt = (rampIndex: number, tone: number): string =>
  String.fromCharCode(FIRST_CODE + rampIndex * TONES_PER_RAMP + tone);

/** 소재의 한 단계를 나타내는 픽셀 글자 */
export function tone(material: Material, step: Tone): string {
  return pixelAt(MATERIALS.indexOf(material), step);
}

/** 이미 칠한 픽셀을 몇 단계 어둡게(음수) 또는 밝게(양수) 바꾼다. 소재의 색이 아니면 그대로 둔다 */
export function stepped(pixel: string, steps: number): string {
  const offset = pixel.charCodeAt(0) - FIRST_CODE;
  if (offset < 0 || offset >= MATERIALS.length * TONES_PER_RAMP) return pixel;
  const rampIndex = Math.floor(offset / TONES_PER_RAMP);
  const next = Math.min(TONES_PER_RAMP - 1, Math.max(0, (offset % TONES_PER_RAMP) + steps));
  return pixelAt(rampIndex, next);
}

export const RAMP_PALETTE: Palette = {
  [LINE]: '#513a47',
  [SOFT_LINE]: '#7d5a62',
  [GROUND_SHADOW]: '#4b334c55',
  ...Object.fromEntries(
    Object.values(RAMP_COLORS).flatMap((colors, rampIndex) =>
      colors.map((color, step) => [pixelAt(rampIndex, step), color]),
    ),
  ),
};
