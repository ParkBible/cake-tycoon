import Phaser from 'phaser';
import type { ZestGame } from '../../core/alley/zestGame';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { TextButton } from '../../ui/TextButton';
import { rectCenterX, type Rect } from '../../ui/rect';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS } from '../../ui/theme';
import { addDragAnywhere, listenToKeys } from './gesture';
import type { Overlay } from './overlay';
import { addPrepFrame, showVerdict, type PrepFrame, type Verdict } from './prepFrame';

// 판 위쪽 끝에서부터 잰다. 그림의 크기는 art/sprites/prep.ts와 같다
const GRATER_TOP = 30;
const LEMON_TOP = 28;
/** 레몬이 강판 위에서 옆으로 오가는 폭. 강판의 손잡이는 피한다 */
const SLIDE = { min: -46, max: 76 } as const;
/** 이만큼 끌면 한 번 문지른 것이다 */
const STROKE_PX = 56;
const PILE = { fromCenterX: -96, top: 102 } as const;
const VERDICT = { fromCenterX: 0, y: 110 } as const;
const TURN_BUTTON = { fromCenterX: 54, top: 100, width: 92, height: 34 } as const;
/** 돌아가는 동안 레몬을 살짝 들었다 놓는다 */
const LIFT_PX = 12;
/** 키로 문지를 때 레몬이 손을 따라가는 빠르기 */
const FOLLOW_MS = 60;

/** 레몬 껍질 갈기. 옆으로 끌어서 문지르고, 빛깔이 옅어지면 돌린다 */
export class ZestOverlay implements Overlay {
  private readonly parts: readonly Phaser.GameObjects.GameObject[];
  private readonly frame: PrepFrame;
  private readonly lemon: Phaser.GameObjects.Image;
  private readonly pile: Phaser.GameObjects.Image;
  private readonly verdict: PixelText;
  private readonly stopListening: readonly (() => void)[];
  private readonly centerX: number;
  private readonly lemonTop: number;
  private lastX = 0;
  /** 손이 레몬을 옮겨 놓은 자리와 화면에 보이는 자리. 강판 가운데에서부터 잰다 */
  private slideX = 0;
  private shownX = 0;

  constructor(
    scene: Phaser.Scene,
    rect: Rect,
    private readonly game: ZestGame,
  ) {
    this.centerX = rectCenterX(rect);
    this.lemonTop = rect.top + LEMON_TOP;
    const turn = () => game.turn();
    const rubTo = (side: number) => this.slideBy(side * STROKE_PX);
    this.stopListening = [
      addDragAnywhere(scene, {
        onStart: ({ x }) => void (this.lastX = x),
        onMove: ({ x }) => {
          this.slideBy(x - this.lastX);
          this.lastX = x;
        },
      }),
      listenToKeys(scene, {
        'keydown-LEFT': () => rubTo(-1),
        'keydown-RIGHT': () => rubTo(1),
        'keydown-SPACE': turn,
        'keydown-ENTER': turn,
      }),
    ];
    this.frame = addPrepFrame(scene, rect, { id: 'zest', starCount: game.faceCount });
    const grater = scene.add
      .image(this.centerX, rect.top + GRATER_TOP, SPRITE_KEYS.prepGrater)
      .setOrigin(0.5, 0);
    this.pile = scene.add
      .image(this.centerX + PILE.fromCenterX, rect.top + PILE.top, SPRITE_KEYS.prepZest(0))
      .setOrigin(0.5, 0);
    this.lemon = scene.add
      .image(this.centerX, this.lemonTop, SPRITE_KEYS.prepLemon(0))
      .setOrigin(0.5, 0);
    this.verdict = addPixelText(scene, {
      x: this.centerX + VERDICT.fromCenterX,
      y: rect.top + VERDICT.y,
      text: '',
      color: TEXT_COLORS.normal,
      align: 'center',
    });
    const { fromCenterX, top, width, height } = TURN_BUTTON;
    const button = scene.add.existing(
      new TextButton(scene, {
        rect: { left: this.centerX + fromCenterX, top: rect.top + top, width, height },
        label: '돌리기',
        onPress: turn,
        hitPadding: { horizontal: 8, vertical: 6 },
        isSilent: true,
      }),
    );
    this.parts = [...this.frame.parts, grater, this.pile, this.lemon, this.verdict, button];
  }

  update(deltaMs: number): void {
    const { game } = this;
    this.shownX += (this.slideX - this.shownX) * (1 - Math.exp(-deltaMs / FOLLOW_MS));
    const lift = Math.sin(game.turnProgress * Math.PI);
    this.lemon
      .setTexture(SPRITE_KEYS.prepLemon(game.shade))
      .setPosition(
        Math.round(this.centerX + this.shownX),
        Math.round(this.lemonTop - lift * LIFT_PX),
      );
    this.pile.setTexture(SPRITE_KEYS.prepZest(game.cleanFaces.length));
    showVerdict(this.verdict, this.verdictNow);
    this.frame.showStars(game.cleanFaces);
  }

  destroy(): void {
    for (const stop of this.stopListening) stop();
    for (const part of this.parts) part.destroy();
  }

  /** 강판 끝에 닿으면 더 가지 않는다. 되돌아와야 또 갈린다 */
  private slideBy(dx: number): void {
    const next = Phaser.Math.Clamp(this.slideX + dx, SLIDE.min, SLIDE.max);
    this.game.rub((next - this.slideX) / STROKE_PX);
    this.slideX = next;
  }

  private get verdictNow(): Verdict | null {
    const { isTurning, shade, cleanFaces, isHurried } = this.game;
    if (isTurning) {
      if (shade === 3) return { text: '앗, 하얀 속!', color: TEXT_COLORS.angry };
      return cleanFaces.at(-1)
        ? { text: '깔끔해요!', color: TEXT_COLORS.accent }
        : { text: '됐어요', color: TEXT_COLORS.earned };
    }
    return isHurried ? { text: '아직 노래요', color: TEXT_COLORS.normal } : null;
  }
}
