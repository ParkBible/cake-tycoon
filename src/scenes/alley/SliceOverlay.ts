import type Phaser from 'phaser';
import type { SliceGame } from '../../core/alley/sliceGame';
import type { Berry, Direction } from '../../data/alley/prep';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { rectCenterX, type Rect } from '../../ui/rect';
import { fillRect } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS, paletteColor } from '../../ui/theme';
import { dotsWidth, drawDots } from './dots';
import { addDragAnywhere, listenToKeys, type ScreenPoint } from './gesture';
import type { Overlay } from './overlay';
import { addPrepFrame, showVerdict, type PrepFrame } from './prepFrame';

// 판 위쪽 끝에서부터 잰다. 도마와 딸기의 크기는 그림(art/sprites/prep.ts)과 같다
const BOARD_TOP = 10;
/** 도마 오른쪽에 칼이 있어서 딸기는 조금 왼쪽에 놓는다 */
const BERRY = { fromCenterX: -8, y: 57 } as const;
/** 도마 왼쪽의 빈자리 */
const VERDICT = { fromCenterX: -127, y: 50 } as const;
/** 딸기가 기다려 주는 시간 */
const PATIENCE = { top: 120, width: 96, height: 5 } as const;
const DOT = { size: 6, gap: 6, top: 132 } as const;
/** 꼭지에서 뾰족한 끝까지 그은 점선과 화살표. 딸기 가운데에서부터 잰다 */
const GUIDE = { from: -34, to: 38, dash: 4, gap: 4, thickness: 2, arrow: 5 } as const;
/** 예쁘게 썰리는 순간 번쩍이는 줄 */
const SLASH = { halfLength: 46, thickness: 3, showMs: 130 } as const;
const COLORS = {
  guide: paletteColor('C'),
  slash: paletteColor('C'),
  empty: paletteColor('c'),
  patience: paletteColor('V'),
} as const;
/** 이만큼은 그어야 어느 쪽인지 알 수 있다 */
const MIN_SWIPE_PX = 24;

const STEPS: Readonly<Record<Direction, ScreenPoint>> = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

/** 딸기 썰기. 꼭지에서 뾰족한 끝 쪽으로 긋는다 */
export class SliceOverlay implements Overlay {
  private readonly parts: readonly Phaser.GameObjects.GameObject[];
  private readonly frame: PrepFrame;
  private readonly image: Phaser.GameObjects.Image;
  private readonly verdict: PixelText;
  private readonly lines: Phaser.GameObjects.Graphics;
  private readonly center: ScreenPoint;
  private readonly stopListening: readonly (() => void)[];
  /** 손을 댄 자리. 한 번 그으면 떼고 다시 대야 한다 */
  private startAt: ScreenPoint | null = null;
  private slashedMs = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly rect: Rect,
    private readonly game: SliceGame,
  ) {
    const centerX = rectCenterX(rect);
    this.center = { x: centerX + BERRY.fromCenterX, y: rect.top + BERRY.y };
    this.stopListening = [
      addDragAnywhere(scene, {
        onStart: (at) => void (this.startAt = at),
        onMove: (at) => this.swipe(at),
      }),
      listenToKeys(scene, {
        'keydown-UP': () => game.slice('up'),
        'keydown-RIGHT': () => game.slice('right'),
        'keydown-DOWN': () => game.slice('down'),
        'keydown-LEFT': () => game.slice('left'),
      }),
    ];
    this.frame = addPrepFrame(scene, rect, { id: 'slice', starCount: game.starCount });
    const board = scene.add
      .image(centerX, rect.top + BOARD_TOP, SPRITE_KEYS.prepBoard)
      .setOrigin(0.5, 0);
    this.image = scene.add.image(
      this.center.x,
      this.center.y,
      SPRITE_KEYS.prepBerry('down', 'whole'),
    );
    this.verdict = addPixelText(scene, {
      x: centerX + VERDICT.fromCenterX,
      y: rect.top + VERDICT.y,
      text: '',
      color: TEXT_COLORS.normal,
      align: 'center',
    });
    this.lines = scene.add.graphics();
    this.parts = [...this.frame.parts, board, this.image, this.verdict, this.lines];
  }

  update(deltaMs: number): void {
    const { berry, lastCut, stars, starCount } = this.game;
    this.frame.showStars(Array.from({ length: starCount }, (_, index) => index < stars));
    this.lines.clear();
    if (!berry) return;
    this.image.setTexture(SPRITE_KEYS.prepBerry(berry.tip, lastCut ?? 'whole'));
    this.slashedMs = lastCut ? this.slashedMs + deltaMs : 0;
    if (!lastCut) this.drawGuide(berry);
    else if (lastCut === 'sliced' && this.slashedMs < SLASH.showMs) this.drawSlash(berry);
    this.drawPatience();
    showVerdict(
      this.verdict,
      lastCut &&
        (lastCut === 'sliced'
          ? { text: '쓱싹!', color: TEXT_COLORS.accent }
          : { text: '삐뚤!', color: TEXT_COLORS.normal }),
    );
  }

  destroy(): void {
    for (const stop of this.stopListening) stop();
    for (const part of this.parts) part.destroy();
  }

  private swipe(at: ScreenPoint): void {
    const { startAt } = this;
    if (!startAt) return;
    const [dx, dy] = [at.x - startAt.x, at.y - startAt.y];
    if (Math.hypot(dx, dy) < MIN_SWIPE_PX) return;
    this.startAt = null;
    if (Math.abs(dx) > Math.abs(dy)) this.game.slice(dx > 0 ? 'right' : 'left');
    else this.game.slice(dy > 0 ? 'down' : 'up');
  }

  private drawGuide({ tip }: Berry): void {
    const { from, to, dash, gap, thickness, arrow } = GUIDE;
    for (let at = from; at < to - arrow; at += dash + gap) {
      this.drawAlong(tip, { from: at, to: at + dash, thickness }, COLORS.guide);
    }
    for (let i = 0; i < arrow; i++) {
      const row = { from: to - i - 1, to: to - i, thickness: 2 + i * 2 };
      this.drawAlong(tip, row, COLORS.guide);
    }
  }

  private drawSlash({ tip }: Berry): void {
    const { halfLength, thickness } = SLASH;
    this.drawAlong(tip, { from: -halfLength, to: halfLength, thickness }, COLORS.slash);
  }

  /** 딸기 가운데를 지나 뾰족한 끝 쪽으로 뻗은 막대 */
  private drawAlong(
    tip: Direction,
    line: { readonly from: number; readonly to: number; readonly thickness: number },
    color: number,
  ): void {
    const { x, y } = STEPS[tip];
    const length = line.to - line.from;
    const isAcross = x !== 0;
    const start = (isAcross ? x : y) > 0 ? line.from : -line.to;
    const side = -Math.floor(line.thickness / 2);
    fillRect(
      this.lines,
      {
        left: this.center.x + (isAcross ? start : side),
        top: this.center.y + (isAcross ? side : start),
        width: isAcross ? length : line.thickness,
        height: isAcross ? line.thickness : length,
      },
      color,
    );
  }

  private drawPatience(): void {
    const { lines, rect, center, game } = this;
    const bar = { ...PATIENCE, left: center.x - PATIENCE.width / 2, top: rect.top + PATIENCE.top };
    fillRect(lines, bar, COLORS.empty);
    fillRect(lines, { ...bar, width: Math.round(bar.width * game.patience) }, COLORS.patience);
    const { berryCount: count, cutCount: filledCount } = game;
    const left = Math.round(rectCenterX(rect) - dotsWidth(count, DOT) / 2);
    drawDots(lines, { ...DOT, left, top: rect.top + DOT.top }, { count, filledCount });
  }
}
