import type Phaser from 'phaser';
import { promisedFavor, type Journey } from '../../core/alley/journey';
import { favorTitle } from '../../core/alley/neighbors';
import { rumorsHeard } from '../../core/alley/rumors';
import { favorLabel } from '../../core/favor';
import type { NeighborFavor } from '../../data/alley/favors';
import type { Rumor, RumorNews } from '../../data/alley/rumors';
import { SHOP_GUEST_LOOKS } from '../../data/alley/shopGuests';
import type { Ingredient } from '../../data/recipes';
import { addPixelText } from '../../ui/PixelText';
import { spreadAround, type Rect } from '../../ui/rect';
import { drawPanel } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS } from '../../ui/theme';
import { NOTE_GAP, RUMOR_NOTE, type AlleyLayout } from './layout';

type Parts = readonly Phaser.GameObjects.GameObject[];

/** "오늘의 준비" 옆에 붙이는 쪽지. 맡은 부탁과 들은 소문이 있을 때만 붙인다 */
export function addPreparationNotes(
  scene: Phaser.Scene,
  notes: AlleyLayout['notes'],
  journey: Journey,
): Parts {
  const favor = promisedFavor(journey);
  const rumors = rumorsHeard(journey);
  const rumorTop = notes.top + (favor ? notes.favor.height + NOTE_GAP : 0);
  return [
    ...(favor ? addFavorNote(scene, notes, favor) : []),
    ...(rumors.length > 0 ? addRumorNote(scene, notes, rumorTop, rumors) : []),
  ];
}

function addFavorNote(
  scene: Phaser.Scene,
  { centerX, top, favor: note }: AlleyLayout['notes'],
  promised: NeighborFavor,
): Parts {
  const { goal, reward } = promised.favor;
  const { width, height, textYs, goalSeparator } = note;
  const [whoY, goalY, rewardY, skippingY] = textYs;
  const addLine = (y: number, text: string, color: string) =>
    addPixelText(scene, { x: centerX, y: top + y, text, color, align: 'center' });
  return [
    addCard(scene, { left: centerX - width / 2, top, width, height }),
    addLine(whoY, favorTitle(promised), TEXT_COLORS.accent),
    addLine(goalY, favorLabel(goal).join(goalSeparator), TEXT_COLORS.normal),
    addLine(rewardY, `지키면 +${reward}`, TEXT_COLORS.earned),
    addLine(skippingY, '건너뛰면 취소', TEXT_COLORS.normal),
  ];
}

function addRumorNote(
  scene: Phaser.Scene,
  { centerX, rumor: { width, step } }: AlleyLayout['notes'],
  top: number,
  rumors: readonly Rumor[],
): Parts {
  const { titleY, entriesTop, bottomMargin, entry } = RUMOR_NOTE;
  const lastEntryTop = entriesTop + step.y * (rumors.length - 1);
  const height = lastEntryTop + entry.height + bottomMargin;
  const entryXs = spreadAround(centerX, rumors.length, step.x);
  return [
    addCard(scene, { left: centerX - width / 2, top, width, height }),
    addPixelText(scene, {
      x: centerX,
      y: top + titleY,
      text: '오늘의 소문',
      color: TEXT_COLORS.accent,
      align: 'center',
    }),
    ...rumors.flatMap(({ news, note }, index) => {
      const left = (entryXs[index] ?? centerX) - entry.width / 2;
      const entryTop = top + entriesTop + step.y * index;
      return [
        scene.add.image(left + entry.iconCenterX, entryTop + entry.height / 2, iconOf(news)),
        addPixelText(scene, {
          x: left + entry.textX,
          y: entryTop + entry.textY,
          text: note.join('\n'),
          color: TEXT_COLORS.normal,
        }),
      ];
    }),
  ];
}

function addCard(scene: Phaser.Scene, rect: Rect): Phaser.GameObjects.Graphics {
  const card = scene.add.graphics();
  drawPanel(card, rect, 'card');
  return card;
}

function iconOf(news: RumorNews): string {
  switch (news.kind) {
    case 'popular':
      return ingredientIcon(news.ingredient);
    case 'gang':
      return SPRITE_KEYS.temperMark;
    case 'guest':
      return SPRITE_KEYS.customer(SHOP_GUEST_LOOKS[news.guest], 'calm');
  }
}

function ingredientIcon(ingredient: Ingredient): string {
  switch (ingredient.kind) {
    case 'sheet':
      return SPRITE_KEYS.sheetIcon(ingredient.id);
    case 'cream':
      return SPRITE_KEYS.creamIcon(ingredient.id);
    case 'topping':
      return SPRITE_KEYS.toppingIcon(ingredient.id);
  }
}
