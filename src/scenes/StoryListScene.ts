import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import { GAME_WIDTH } from '../config';
import type { SaveData } from '../core/save';
import { isStoryNew, isStoryOpen } from '../core/story';
import { MENU } from '../data/music/menu';
import { STORIES, STORY_IDS, type StoryId } from '../data/story';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { MENU_BUTTON, TextButton, addButtonRow } from '../ui/TextButton';
import { addMenuHeader } from '../ui/menuHeader';
import { rectCenterX, type Rect } from '../ui/rect';
import { drawPanel } from '../ui/shapes';
import { centeredTextY } from '../ui/textLayout';
import { DISABLED_ALPHA, TEXT_COLORS } from '../ui/theme';
import { goToDaySelect, goToStory } from './navigation';
import { addSoundButton } from './soundButton';

// 이야기 다시 보기 화면 배치 (640×360)
const ROW = { top: 68, width: 280, height: 36, gap: 12 } as const;
const ROW_HIT_PADDING = { horizontal: 8, vertical: ROW.gap / 2 } as const;
const BUTTONS = { ...MENU_BUTTON, top: 284 } as const;

export class StoryListScene extends Phaser.Scene {
  constructor() {
    super('StoryList');
  }

  create(): void {
    const save = saveStore.data;
    gameAudio.playMusic(MENU);
    addMenuHeader(this, '이야기', save.coins);
    addSoundButton(this);

    STORY_IDS.forEach((id, index) => {
      const rect: Rect = {
        left: (GAME_WIDTH - ROW.width) / 2,
        top: ROW.top + index * (ROW.height + ROW.gap),
        width: ROW.width,
        height: ROW.height,
      };
      const label = storyLabel(save, id);
      if (!isStoryOpen(save, id)) {
        this.addLockedRow(rect, label);
        return;
      }
      const onPress = () => goToStory(this, id);
      this.add.existing(
        new TextButton(this, { rect, label, onPress, hitPadding: ROW_HIT_PADDING }),
      );
    });

    addButtonRow(this, BUTTONS, [
      { label: '날짜 고르기', onPress: () => goToDaySelect(this), isPrimary: true },
    ]);
  }

  private addLockedRow(rect: Rect, label: string): void {
    drawPanel(this.add.graphics(), rect, 'disabledCard');
    addPixelText(this, {
      x: rectCenterX(rect),
      y: centeredTextY(rect.top, rect.height),
      text: label,
      color: TEXT_COLORS.normal,
      align: 'center',
    }).setAlpha(DISABLED_ALPHA);
  }
}

/** 제목만 봐도 뒷이야기를 짐작할 수 있으니 열리기 전에는 언제 열리는지만 알려 준다 */
function storyLabel(save: SaveData, id: StoryId): string {
  const { title, afterDay } = STORIES[id];
  if (afterDay !== null && !isStoryOpen(save, id)) return `${afterDay}일차 목표를 채우면 열려요`;
  return isStoryNew(save, id) ? `${title} NEW` : title;
}
