import type { Palette } from './sprite.ts';

// 소재마다 정해 둔 색 단계. 어두운 것부터 [선, 짙은 그늘, 그늘, 바탕, 빛]이다.
// 크림색, 로즈핑크, 세이지그린, 캐러멜색을 중심에 두고, 그늘로 갈수록 보랏빛으로 기울인다.

const RAMP_COLORS = {
  cream: ['#93706b', '#cfa990', '#ebcfb2', '#fbead0', '#fff8ea'],
  rose: ['#8d4a5e', '#c57083', '#e3949d', '#f4b9b8', '#fcd9d1'],
  berry: ['#6b3249', '#8f4159', '#b45a6e', '#d17c86', '#e8a4a2'],
  sage: ['#46594f', '#62806a', '#85a384', '#abc3a0', '#d0ddba'],
  leaf: ['#3f5547', '#557a55', '#779a62', '#9dba75', '#c9d694'],
  caramel: ['#6d4336', '#99603f', '#c08450', '#dfaa6d', '#f3cf96'],
  choco: ['#3f2a31', '#583a39', '#745046', '#936a57', '#b48a6f'],
  gold: ['#8a5a3a', '#bd8240', '#e0ab55', '#f3cd7c', '#fdeab3'],
  skin: ['#a8605a', '#dc9583', '#f5c0a8', '#fee2cc', '#fff3e4'],
  hazel: ['#7d4d43', '#a56e55', '#c68f69', '#dfb087', '#f2cfa6'],
  night: ['#33283a', '#413349', '#554560', '#6f5d7b', '#927e9b'],
  navy: ['#363a55', '#434a6c', '#59638a', '#7681a6', '#9ca6c2'],
  silver: ['#73687c', '#9b8fa3', '#bdb2bf', '#dcd3d6', '#f4eee9'],
  lilac: ['#5f5077', '#8472a0', '#a593bf', '#c6b6d8', '#e4daeb'],
  red: ['#7d2f43', '#ad4150', '#d4605c', '#ee8b76', '#fcbd9d'],
  blueberry: ['#413c66', '#58548a', '#7974ac', '#a19dca', '#ccc9e3'],
  stone: ['#8b767a', '#aa9490', '#c6b0a4', '#dcc9b8', '#ecdfcc'],
  haze: ['#9c8fa5', '#b0a3b3', '#c4b7c0', '#d6cacb', '#e6dcd6'],
  sky: ['#7ba3b8', '#97bfcb', '#b7d6d8', '#d4e7e0', '#f0f2e2'],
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
