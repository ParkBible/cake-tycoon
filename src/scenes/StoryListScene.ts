import Phaser from 'phaser';
import { gameAudio } from '../audio/gameAudio';
import type { ScreenShape } from '../config';
import type { SaveData } from '../core/save';
import { isStoryNew, isStoryOpen } from '../core/story';
import { MENU } from '../data/music/menu';
import { STORIES, STORY_IDS, type StoryId } from '../data/story';
import { saveStore } from '../storage/saveStore';
import { addPixelText } from '../ui/PixelText';
import { TextButton } from '../ui/TextButton';
import { addMenuButtons } from '../ui/menuButtons';
import { addMenuHeader } from '../ui/menuHeader';
import { rectCenterX, type Rect } from '../ui/rect';
import { screenShapeOf, screenSizeOf } from '../ui/screen';
import { drawPanel } from '../ui/shapes';
import { centeredTextY } from '../ui/textLayout';
import { DISABLED_ALPHA, TEXT_COLORS } from '../ui/theme';
import { goToDaySelect, goToStory } from './navigation';
import { addSoundButton } from './soundButton';

/** 이야기를 한 줄에 하나씩 가운데에 쌓는다 */
interface RowLayout {
  readonly firstTop: number;
  readonly width: number;
  readonly height: number;
  readonly gap: number;
}

const ROWS: Readonly<Record<ScreenShape, RowLayout>> = {
  wide: { firstTop: 68, width: 280, height: 36, gap: 12 },
  tall: { firstTop: 112, width: 300, height: 48, gap: 16 },
};
const ROW_HIT_PADDING_X = 8;

export class StoryListScene extends Phaser.Scene {
  constructor() {
    super('StoryList');
  }

  create(): void {
    const save = saveStore.data;
    gameAudio.playMusic(MENU);
    addMenuHeader(this, '이야기', save.coins);
    addSoundButton(this);

    const { firstTop, width, height, gap } = ROWS[screenShapeOf(this)];
    const left = (screenSizeOf(this).width - width) / 2;
    const hitPadding = { horizontal: ROW_HIT_PADDING_X, vertical: gap / 2 };
    STORY_IDS.forEach((id, index) => {
      const rect: Rect = { left, top: firstTop + index * (height + gap), width, height };
      const label = storyLabel(save, id);
      if (!isStoryOpen(save, id)) {
        this.addLockedRow(rect, label);
        return;
      }
      const onPress = () => goToStory(this, id);
      this.add.existing(new TextButton(this, { rect, label, onPress, hitPadding }));
    });

    addMenuButtons(this, [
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
