import Phaser from 'phaser';
import type { FightGame } from '../../core/alley/fightGame';
import type { Activity } from '../../core/alley/stroll';
import { DODGE_FOR, FIGHT, FIGHT_HINTS, type DodgeMove } from '../../data/alley/fights';
import { ALLEY_SPEAKER_NAMES } from '../../data/alley/script';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { TextButton } from '../../ui/TextButton';
import { addPressAnywhere } from '../../ui/pressAnywhere';
import { drawPanel, fillRect } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS, paletteColor } from '../../ui/theme';
import type { AlleyLayout } from './layout';
import type { Overlay } from './overlay';

export type FightActivity = Extract<Activity, { readonly kind: 'fight' }>;

export interface FightHandlers {
  readonly onDodge: (move: DodgeMove) => void;
  /** 버튼이 아닌 곳을 눌렀다. 빈틈일 때만 딱밤이 된다 */
  readonly onFlick: () => void;
}

const HINT_Y = 9;
/** 민구의 하트와 딱밤을 놓은 횟수가 놓이는 줄. 판 위쪽 끝에서부터 잰다 */
const SCORE = { top: 32, marginX: 16 } as const;
const HEART_STEP = 18;
const DOT = { size: 8, gap: 6, offsetY: 3 } as const;
const COLORS = { flicked: paletteColor('q'), left: paletteColor('P') } as const;

const MOVES: readonly DodgeMove[] = ['duck', 'jump'];
const LABELS: Readonly<Record<DodgeMove, string>> = { duck: '숙이기 ↓', jump: '뛰기 ↑' };
const FLICK_LABEL = '딱밤!';
const KEYS: Readonly<Record<DodgeMove, readonly string[]>> = {
  duck: ['keydown-DOWN', 'keydown-S'],
  jump: ['keydown-UP', 'keydown-W'],
};

/** 싸우는 동안의 버튼 두 개와 남은 하트. 무엇을 눌러야 하는지 말로도 알려 준다 */
export class FightOverlay implements Overlay {
  private readonly game: FightGame;
  /** 첫 상대와 싸울 때는 눌러야 할 버튼만 또렷하게 보여 준다 */
  private readonly isCoaching: boolean;
  private readonly hint: PixelText;
  private readonly foeName: PixelText;
  private readonly hearts: readonly Phaser.GameObjects.Image[];
  private readonly buttons: Readonly<Record<DodgeMove, TextButton>>;
  private readonly panel: Phaser.GameObjects.Graphics;
  private readonly dots: Phaser.GameObjects.Graphics;
  private readonly dotsLeft: number;
  private readonly stopListening: () => void;

  constructor(
    scene: Phaser.Scene,
    private readonly place: AlleyLayout['fight'],
    { foe, game }: FightActivity,
    { onDodge, onFlick }: FightHandlers,
  ) {
    this.game = game;
    this.isCoaching = foe === 'chan';
    const { panel } = place;
    const stopPress = addPressAnywhere(scene, onFlick);
    this.panel = scene.add.graphics();
    drawPanel(this.panel, panel, 'card');
    this.hint = addPixelText(scene, {
      x: panel.left + panel.width / 2,
      y: panel.top + HINT_Y,
      text: '',
      color: TEXT_COLORS.normal,
      align: 'center',
    });
    const scoreTop = panel.top + SCORE.top;
    this.hearts = Array.from({ length: FIGHT.hearts }, (_, index) =>
      scene.add
        .image(panel.left + SCORE.marginX + index * HEART_STEP, scoreTop, SPRITE_KEYS.heartFull)
        .setOrigin(0),
    );
    const dotsWidth = game.goalCount * (DOT.size + DOT.gap) - DOT.gap;
    this.dotsLeft = panel.left + panel.width - SCORE.marginX - dotsWidth;
    this.foeName = addPixelText(scene, {
      x: this.dotsLeft - DOT.gap,
      y: scoreTop,
      text: ALLEY_SPEAKER_NAMES[foe],
      color: TEXT_COLORS.normal,
      align: 'right',
    });
    this.dots = scene.add.graphics();
    const addButton = (move: DodgeMove) =>
      scene.add.existing(
        new TextButton(scene, {
          rect: place.buttons[move],
          label: LABELS[move],
          onPress: () => onDodge(move),
          isSilent: true,
        }),
      );
    this.buttons = { duck: addButton('duck'), jump: addButton('jump') };
    const stopKeys = listenToMoves(scene, onDodge);
    this.stopListening = () => {
      stopPress();
      stopKeys();
    };
    this.update();
  }

  update(): void {
    const { game } = this;
    const { phase } = game;
    const isOpening = phase.kind === 'opening';
    const wanted = phase.kind === 'windup' ? DODGE_FOR[phase.height] : null;
    for (const move of MOVES) {
      this.buttons[move]
        .setLabel(isOpening ? FLICK_LABEL : LABELS[move])
        .setDimmed(this.isCoaching && wanted !== null && wanted !== move);
    }
    this.hint.setText(this.hintText);
    this.hint.setColor(isOpening ? TEXT_COLORS.accent : TEXT_COLORS.normal);
    this.hearts.forEach((heart, index) =>
      heart.setTexture(index < game.hearts ? SPRITE_KEYS.heartFull : SPRITE_KEYS.heartEmpty),
    );
    this.drawDots();
  }

  destroy(): void {
    this.stopListening();
    const parts = [this.panel, this.dots, this.hint, this.foeName, ...this.hearts];
    for (const part of [...parts, ...Object.values(this.buttons)]) part.destroy();
  }

  private get hintText(): string {
    const { phase } = this.game;
    switch (phase.kind) {
      case 'windup':
      case 'strike':
        return FIGHT_HINTS[phase.height];
      case 'over':
        return FIGHT_HINTS.flick;
      default:
        return FIGHT_HINTS[phase.kind];
    }
  }

  private drawDots(): void {
    this.dots.clear();
    for (let index = 0; index < this.game.goalCount; index++) {
      fillRect(
        this.dots,
        {
          left: this.dotsLeft + index * (DOT.size + DOT.gap),
          top: this.place.panel.top + SCORE.top + DOT.offsetY,
          width: DOT.size,
          height: DOT.size,
        },
        index < this.game.hitCount ? COLORS.flicked : COLORS.left,
      );
    }
  }
}

/** 방향키로도 피한다. 돌려준 함수를 부르면 그만 받는다 */
function listenToMoves(scene: Phaser.Scene, onDodge: (move: DodgeMove) => void): () => void {
  const { keyboard } = scene.input;
  const stops = MOVES.flatMap((move) => {
    const press = ({ repeat }: KeyboardEvent) => {
      if (!repeat) onDodge(move);
    };
    return KEYS[move].map((key) => {
      keyboard?.on(key, press);
      return () => keyboard?.off(key, press);
    });
  });
  return () => {
    for (const stop of stops) stop();
  };
}
