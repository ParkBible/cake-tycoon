import type Phaser from 'phaser';
import { PixelText } from '../../ui/PixelText';
import { rectCenterX } from '../../ui/rect';
import { centeredTextY } from '../../ui/textLayout';
import { TEXT_COLORS } from '../../ui/theme';
import { SIGN_BOARD } from './stageLayout';

/** 가게 간판에 적힌 이름. 간판이 그려진 배경 위에 무대 좌표 그대로 얹는다 */
export function signText(scene: Phaser.Scene, shopName: string): PixelText {
  return new PixelText(scene, {
    x: rectCenterX(SIGN_BOARD),
    y: centeredTextY(SIGN_BOARD.top, SIGN_BOARD.height),
    text: shopName,
    color: TEXT_COLORS.accent,
    align: 'center',
  });
}
