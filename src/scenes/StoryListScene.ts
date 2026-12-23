import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import type { SaveData } from '../core/save';
import { isStoryNew, isStoryOpen } from '../core/story';
import { STORIES, STORY_IDS, type StoryId } from '../data/story';
import { saveStore } from '../storage/saveStore';
import { MENU_BUTTON, TextButton, addButtonRow } from '../ui/TextButton';
import { addMenuHeader } from '../ui/menuHeader';
import { UI_COLORS } from '../ui/theme';
import { goToDaySelect, goToStory } from './navigation';

// 이야기 다시 보기 화면 배치 (640×360). 임시 그림이라 M5에서 다시 맞춘다
const ROW = { top: 68, width: 280, height: 36, gap: 12 } as const;
const ROW_HIT_PADDING = { horizontal: 8, vertical: ROW.gap / 2 } as const;
const BUTTONS = { ...MENU_BUTTON, top: 288 } as const;

export class StoryListScene extends Phaser.Scene {
  constructor() {
    super('StoryList');
  }

  create(): void {
    const save = saveStore.data;
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    addMenuHeader(this, '이야기', save.coins);

    STORY_IDS.forEach((id, index) => {
      const isOpen = isStoryOpen(save, id);
      const button = new TextButton(this, {
        rect: {
          left: (GAME_WIDTH - ROW.width) / 2,
          top: ROW.top + index * (ROW.height + ROW.gap),
          width: ROW.width,
          height: ROW.height,
        },
        label: storyLabel(save, id),
        onPress: () => {
          if (isOpen) goToStory(this, id);
        },
        hitPadding: ROW_HIT_PADDING,
      });
      this.add.existing(button).setDimmed(!isOpen);
    });

    const back = () => goToDaySelect(this);
    addButtonRow(this, BUTTONS, [{ label: '날짜 고르기', onPress: back }]);
    this.input.keyboard?.once('keydown-ENTER', back);
  }
}

/** 제목만 봐도 뒷이야기를 짐작할 수 있으니 열리기 전에는 언제 열리는지만 알려 준다 */
function storyLabel(save: SaveData, id: StoryId): string {
  const { title, afterDay } = STORIES[id];
  if (afterDay !== null && !isStoryOpen(save, id)) return `${afterDay}일차 목표를 채우면 열려요`;
  return isStoryNew(save, id) ? `${title} NEW` : title;
}
