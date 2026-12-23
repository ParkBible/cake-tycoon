import type Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { TEXT_COLORS } from '../ui/theme';

const NOTICE_Y = 332;

/** 창을 닫으면 기록이 사라지는 브라우저라면, 며칠씩 하기 전에 화면 아래쪽에 알려 준다 */
export function addStorageNotice(scene: Phaser.Scene): void {
  if (saveStore.isPersistent) return;
  addPixelText(scene, {
    x: GAME_WIDTH / 2,
    y: NOTICE_Y,
    text: '이 브라우저에는 저장할 수 없어요. 창을 닫으면 기록이 사라져요',
    color: TEXT_COLORS.angry,
    align: 'center',
  });
}
