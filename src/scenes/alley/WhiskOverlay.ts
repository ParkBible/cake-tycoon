import type Phaser from 'phaser';
import type { WhiskGame } from '../../core/alley/whiskGame';
import { WHISK_KEY_TURNS_PER_SEC } from '../../data/alley/prep';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { rectCenterX, type Rect } from '../../ui/rect';
import { fillRect } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS, paletteColor } from '../../ui/theme';
import { addDragAnywhere, listenToKeys, type ScreenPoint } from './gesture';
import { drawNeedle } from './needle';
import type { Overlay } from './overlay';
import { addPrepFrame, showVerdict, type PrepFrame } from './prepFrame';

// 판 위쪽 끝에서부터 잰다. 볼과 거품기의 크기는 그림(art/sprites/prep.ts)과 같다
const BOWL = { top: 28, creamY: 62 } as const;
/** 거품기 끝이 크림 위에서 도는 길. 비스듬히 내려다봐서 납작하다 */
const ORBIT = { x: 34, y: 9 } as const;
const SPATTER_TOP = 24;
const VERDICT = { fromCenterX: 116, y: 96 } as const;
const GAUGE = { top: 123, width: 240, height: 12 } as const;
/** 알맞은 빠르기로 얼마나 저었는지 */
const PROGRESS = { top: 140, height: 4 } as const;
/** 막대 오른쪽 끝의 빠르기. 1초에 도는 바퀴 수 */
const GAUGE_TURNS_PER_SEC = 3.6;
const COLORS = {
  empty: paletteColor('c'),
  target: paletteColor('V'),
  needle: paletteColor('q'),
  progress: paletteColor('p'),
} as const;
/** 이만큼은 움직여야 손이 어느 쪽으로 가는지 알 수 있다 */
const MIN_MOVE_PX = 6;
const FULL_TURN = Math.PI * 2;

/** 크림 젓기. 손이 향하는 쪽이 한 바퀴 도는 만큼 저은 것으로 쳐서, 화면 어디에 원을 그려도 된다 */
export class WhiskOverlay implements Overlay {
  private readonly parts: readonly Phaser.GameObjects.GameObject[];
  private readonly frame: PrepFrame;
  private readonly bowl: Phaser.GameObjects.Image;
  private readonly whisk: Phaser.GameObjects.Image;
  private readonly spatter: Phaser.GameObjects.Image;
  private readonly verdict: PixelText;
  private readonly gauge: Phaser.GameObjects.Graphics;
  private readonly bar: Rect;
  private readonly center: ScreenPoint;
  private readonly stopListening: readonly (() => void)[];
  private lastAt: ScreenPoint = { x: 0, y: 0 };
  /** 손이 마지막으로 향한 쪽. 이제 막 댔으면 null */
  private lastAngle: number | null = null;
  private isKeyHeld = false;

  constructor(
    scene: Phaser.Scene,
    rect: Rect,
    private readonly game: WhiskGame,
  ) {
    const centerX = rectCenterX(rect);
    this.center = { x: centerX, y: rect.top + BOWL.creamY };
    this.bar = { ...GAUGE, left: centerX - GAUGE.width / 2, top: rect.top + GAUGE.top };
    const hold = () => void (this.isKeyHeld = true);
    const release = () => void (this.isKeyHeld = false);
    this.stopListening = [
      addDragAnywhere(scene, {
        onStart: (at) => {
          this.lastAt = at;
          this.lastAngle = null;
        },
        onMove: (at) => this.follow(at),
      }),
      listenToKeys(scene, {
        'keydown-SPACE': hold,
        'keyup-SPACE': release,
        'keydown-RIGHT': hold,
        'keyup-RIGHT': release,
      }),
    ];
    this.frame = addPrepFrame(scene, rect, { id: 'whisk', starCount: game.stageCount });
    this.bowl = scene.add
      .image(centerX, rect.top + BOWL.top, SPRITE_KEYS.prepBowl(0))
      .setOrigin(0.5, 0);
    this.whisk = scene.add.image(centerX, 0, SPRITE_KEYS.prepWhisk).setOrigin(0.5, 1);
    this.spatter = scene.add
      .image(centerX, rect.top + SPATTER_TOP, SPRITE_KEYS.prepSpatter)
      .setOrigin(0.5, 0)
      .setVisible(false);
    this.verdict = addPixelText(scene, {
      x: centerX + VERDICT.fromCenterX,
      y: rect.top + VERDICT.y,
      text: '',
      color: TEXT_COLORS.angry,
      align: 'center',
    });
    this.gauge = scene.add.graphics();
    this.parts = [
      ...this.frame.parts,
      this.bowl,
      this.whisk,
      this.spatter,
      this.verdict,
      this.gauge,
    ];
  }

  update(deltaMs: number): void {
    const { game, center } = this;
    if (this.isKeyHeld) game.stir((WHISK_KEY_TURNS_PER_SEC * deltaMs) / 1000);
    this.bowl.setTexture(SPRITE_KEYS.prepBowl(game.thickness));
    const angle = game.turns * FULL_TURN;
    this.whisk.setPosition(
      Math.round(center.x + Math.cos(angle) * ORBIT.x),
      Math.round(center.y + Math.sin(angle) * ORBIT.y),
    );
    this.spatter.setVisible(game.isWiping);
    showVerdict(
      this.verdict,
      game.isWiping ? { text: '앗, 튀었다!', color: TEXT_COLORS.angry } : null,
    );
    this.frame.showStars(game.cleanStages);
    this.drawGauge();
  }

  destroy(): void {
    for (const stop of this.stopListening) stop();
    for (const part of this.parts) part.destroy();
  }

  private follow(at: ScreenPoint): void {
    const [dx, dy] = [at.x - this.lastAt.x, at.y - this.lastAt.y];
    if (Math.hypot(dx, dy) < MIN_MOVE_PX) return;
    const angle = Math.atan2(dy, dx);
    if (this.lastAngle !== null) this.game.stir(turnBetween(this.lastAngle, angle) / FULL_TURN);
    this.lastAngle = angle;
    this.lastAt = at;
  }

  private drawGauge(): void {
    const { bar, gauge } = this;
    const { pace, progress, turnsPerSec } = this.game;
    const partOf = (speed: number): number => Math.min(1, speed / GAUGE_TURNS_PER_SEC);
    gauge.clear();
    fillRect(gauge, bar, COLORS.empty);
    if (!pace) return;
    const left = bar.left + Math.round(bar.width * partOf(pace.min));
    const right = bar.left + Math.round(bar.width * partOf(pace.max));
    fillRect(gauge, { ...bar, left, width: right - left }, COLORS.target);
    drawNeedle(gauge, bar, { part: partOf(turnsPerSec), color: COLORS.needle });
    const track = { ...bar, top: bar.top + PROGRESS.top - GAUGE.top, height: PROGRESS.height };
    fillRect(gauge, track, COLORS.empty);
    fillRect(gauge, { ...track, width: Math.round(bar.width * progress) }, COLORS.progress);
  }
}

/** 손의 방향이 얼마나 꺾였는지. 반 바퀴를 넘으면 가까운 쪽으로 잰다 */
function turnBetween(from: number, to: number): number {
  const turn = Math.abs(to - from) % FULL_TURN;
  return Math.min(turn, FULL_TURN - turn);
}
