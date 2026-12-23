import type Phaser from 'phaser';
import { fillRect } from './shapes';
import { SKIN_COLOR } from './theme';

// 새미 얼굴 임시 그림. M5에서 표정이 있는 얼굴 그림으로 바꾼다

export const SAEMI_HAIR_COLOR = 0xc08a58;
const EYE_COLOR = 0x5a3a2c;
const CHEEK_COLOR = 0xf4a8a0;

export const SAEMI_FACE = { width: 40, height: 40 } as const;
/** 얼굴 양옆으로 내려오는 머리카락 */
const HAIR_SIDE = 4;
const BANGS_HEIGHT = 12;
/** 눈꼬리가 처져 보이게 바깥쪽 끝을 한 칸 내린다. 위치는 그림 왼쪽 위에서 잰다 */
const EYES = [
  { left: 12, top: 18, tailLeft: 10 },
  { left: 24, top: 18, tailLeft: 28 },
] as const;
const EYE = { width: 4, height: 6, tailWidth: 2, tailHeight: 2 } as const;
const CHEEKS = { lefts: [8, 27], top: 28, width: 5, height: 2 } as const;
const MOUTH = { left: 18, top: 30, width: 4, height: 2 } as const;

export function drawSaemiFace(g: Phaser.GameObjects.Graphics, left: number, top: number): void {
  const { width, height } = SAEMI_FACE;
  fillRect(g, { left, top, width, height }, SAEMI_HAIR_COLOR);
  fillRect(
    g,
    {
      left: left + HAIR_SIDE,
      top: top + BANGS_HEIGHT,
      width: width - HAIR_SIDE * 2,
      height: height - BANGS_HEIGHT,
    },
    SKIN_COLOR,
  );
  for (const eye of EYES) {
    const eyeTop = top + eye.top;
    fillRect(g, { ...EYE, left: left + eye.left, top: eyeTop }, EYE_COLOR);
    fillRect(
      g,
      {
        left: left + eye.tailLeft,
        top: eyeTop + EYE.height - EYE.tailHeight,
        width: EYE.tailWidth,
        height: EYE.tailHeight,
      },
      EYE_COLOR,
    );
  }
  for (const cheekLeft of CHEEKS.lefts) {
    fillRect(g, { ...CHEEKS, left: left + cheekLeft, top: top + CHEEKS.top }, CHEEK_COLOR);
  }
  fillRect(g, { ...MOUTH, left: left + MOUTH.left, top: top + MOUTH.top }, CHEEK_COLOR);
}
