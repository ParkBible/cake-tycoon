import type Phaser from 'phaser';
import {
  errandsLeft,
  helpableCount,
  isFirstTeaDay,
  preparedIngredient,
  promisedFavor,
  teaPrice,
  todaysPrep,
  type Journey,
} from '../../core/alley/journey';
import { favorTitle, hasUnheardFavor } from '../../core/alley/neighbors';
import { abilityHelp } from '../../core/abilities';
import { favorLabel } from '../../core/favor';
import { ABILITY_IDS, ABILITY_NAMES } from '../../data/abilities';
import { GIFTS } from '../../data/alley/errands';
import type { NeighborFavor } from '../../data/alley/favors';
import { PREPS } from '../../data/alley/prep';
import { TEA_NAME } from '../../data/tea';
import { addPixelText } from '../../ui/PixelText';
import { addButtonRow } from '../../ui/TextButton';
import { addHitZone } from '../../ui/hitZone';
import { rectCenterX, type Rect } from '../../ui/rect';
import { screenSizeOf } from '../../ui/screen';
import { drawPanel, fillRect } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS, paletteColor } from '../../ui/theme';
import type { AlleyLayout } from './layout';
import type { Overlay } from './overlay';

const DIM_ALPHA = 0.35;
const TITLE_Y = 14;
const MARGIN_X = 20;
const DIVIDER_Y = 48;
/** 능력치 한 줄. 판 위쪽 끝에서부터 잰다 */
const ROW = { top: 58, step: 21, nameX: 22, helpX: 98, textY: -1 } as const;
const EXTRAS_GAP = 8;
const NOTE_FROM_BUTTONS = 24;
const BUTTONS = { width: 100, height: 36, gap: 8, bottomMargin: 14 } as const;

export interface PreparationActions {
  readonly onOpen: () => void;
  /** 장사를 안 하고 바로 저녁으로 간다 */
  readonly onSkip: () => void;
  readonly onBack: () => void;
}

/** 입간판을 내놓기 전에 보는 "오늘의 준비". 아침에 한 일이 장사에 어떻게 도움이 되는지 알려 준다 */
export class PreparationOverlay implements Overlay {
  private readonly parts: Phaser.GameObjects.GameObject[] = [];
  private readonly rect: Rect;

  constructor(
    private readonly scene: Phaser.Scene,
    { preparation: rect, favorNote }: Pick<AlleyLayout, 'preparation' | 'favorNote'>,
    journey: Journey,
    { onOpen, onSkip, onBack }: PreparationActions,
  ) {
    this.rect = rect;
    const screen: Rect = { left: 0, top: 0, ...screenSizeOf(scene) };
    // 뒤에 있는 가게가 눌리지 않게 덮는다
    const blocker = addHitZone(scene, screen, () => undefined);
    const panel = scene.add.graphics();
    panel.fillStyle(paletteColor('H'), DIM_ALPHA).fillRect(0, 0, screen.width, screen.height);
    drawPanel(panel, rect, 'card');
    fillRect(
      panel,
      {
        left: rect.left + MARGIN_X,
        top: rect.top + DIVIDER_Y,
        width: rect.width - MARGIN_X * 2,
        height: 1,
      },
      paletteColor('P'),
    );
    this.parts.push(blocker, panel);
    this.parts.push(
      addPixelText(scene, {
        x: rectCenterX(rect),
        y: rect.top + TITLE_Y,
        text: '오늘의 준비',
        color: TEXT_COLORS.accent,
        scale: 2,
        align: 'center',
      }),
    );
    this.addAbilities(journey);
    this.addExtras(journey);
    const favor = promisedFavor(journey);
    if (favor) this.addFavor(favor, favorNote);

    const buttonsTop = rect.top + rect.height - BUTTONS.bottomMargin - BUTTONS.height;
    this.parts.push(
      addPixelText(scene, {
        x: rectCenterX(rect),
        y: buttonsTop - NOTE_FROM_BUTTONS,
        text: sunNote(journey),
        color: TEXT_COLORS.normal,
        align: 'center',
      }),
      ...addButtonRow(scene, { ...BUTTONS, top: buttonsTop }, [
        { label: '더 둘러보기', onPress: onBack },
        { label: '장사 건너뛰기', onPress: onSkip },
        { label: '문 열기', onPress: onOpen, isPrimary: true },
      ]),
    );
  }

  update(): void {
    // 누를 때까지 기다린다
  }

  destroy(): void {
    for (const part of this.parts) part.destroy();
  }

  private addAbilities({ abilities }: Journey): void {
    ABILITY_IDS.forEach((id, index) => {
      const top = this.rect.top + ROW.top + index * ROW.step;
      const help = abilityHelp(id, abilities);
      this.addRow(top, `${ABILITY_NAMES[id]} ${abilities[id]}`, help ?? '아직 처음 그대로예요', {
        icon: SPRITE_KEYS.abilityIcon(id),
        color: help ? TEXT_COLORS.earned : TEXT_COLORS.normal,
      });
    });
  }

  /** 손질한 재료와 오늘 파는 냉차와 받아 온 것들 */
  private addExtras(journey: Journey): void {
    const top = this.rect.top + ROW.top + ABILITY_IDS.length * ROW.step + EXTRAS_GAP;
    const prepId = todaysPrep(journey);
    const prepared = preparedIngredient(journey);
    const price = teaPrice(journey);
    // 처음 배운 날에는 가게에서 새미가 냉차라고 이름을 붙이기 전이다
    const teaName = isFirstTeaDay(journey) ? '우린 차' : TEA_NAME;
    const extras: readonly { name: string; help: string; isReady?: boolean }[] = [
      ...(prepId
        ? [
            {
              name: PREPS[prepId].name,
              help: prepared
                ? `${PREPS[prepId].cakeName}마다 ${prepared.bonus}씩 더 받아요`
                : '새미와 함께 할 수 있어요',
              isReady: prepared !== null,
            },
          ]
        : []),
      ...(price === null ? [] : [{ name: teaName, help: `한 잔에 ${price}씩 팔아요` }]),
      ...journey.morning.gifts.map((id) => GIFTS[id]),
    ];
    extras.forEach(({ name, help, isReady = true }, index) => {
      this.addRow(top + index * ROW.step, name, help, {
        icon: isReady ? SPRITE_KEYS.starFull : SPRITE_KEYS.starEmpty,
        color: isReady ? TEXT_COLORS.earned : TEXT_COLORS.normal,
      });
    });
  }

  /** 맡은 부탁은 옆에 쪽지로 붙인다 */
  private addFavor(
    promised: NeighborFavor,
    { rect, textYs, goalSeparator }: AlleyLayout['favorNote'],
  ): void {
    const { goal, reward } = promised.favor;
    const card = this.scene.add.graphics();
    drawPanel(card, rect, 'card');
    const addLine = (y: number, text: string, color: string) =>
      addPixelText(this.scene, { x: rectCenterX(rect), y, text, color, align: 'center' });
    const [whoY, goalY, rewardY, skippingY] = textYs;
    this.parts.push(
      card,
      addLine(whoY, favorTitle(promised), TEXT_COLORS.accent),
      addLine(goalY, favorLabel(goal).join(goalSeparator), TEXT_COLORS.normal),
      addLine(rewardY, `지키면 +${reward}`, TEXT_COLORS.earned),
      addLine(skippingY, '건너뛰면 취소', TEXT_COLORS.normal),
    );
  }

  private addRow(
    top: number,
    name: string,
    help: string,
    { icon, color }: { readonly icon: string; readonly color: string },
  ): void {
    const left = this.rect.left + MARGIN_X;
    this.parts.push(
      this.scene.add.image(left, top, icon).setOrigin(0),
      addPixelText(this.scene, {
        x: left + ROW.nameX,
        y: top + ROW.textY,
        text: name,
        color: TEXT_COLORS.normal,
      }),
      addPixelText(this.scene, { x: left + ROW.helpX, y: top + ROW.textY, text: help, color }),
    );
  }
}

function sunNote(journey: Journey): string {
  if (hasUnheardFavor(journey)) return '골목에 부탁이 있는 이웃이 있어요';
  if (errandsLeft(journey) === 0) return '해가 다 떴어요!';
  const count = helpableCount(journey);
  return count > 0 ? `아직 ${count}번 더 도울 수 있어요` : '오늘 할 수 있는 일은 다 했어요';
}
