import type Phaser from 'phaser';
import { PREP_HINTS, type PrepId } from '../../data/alley/prep';
import { addPixelText, type PixelText } from '../../ui/PixelText';
import { rectCenterX, type Rect } from '../../ui/rect';
import { drawPanel } from '../../ui/shapes';
import { SPRITE_KEYS } from '../../ui/sprites';
import { TEXT_COLORS } from '../../ui/theme';

// 재료 손질 놀이판에 늘 있는 것. 판 위쪽 끝에서부터 잰다. 거품기 손잡이가 가운데 위까지 솟으니 거기는 비워 둔다
const HINT_Y = 147;
/** 오른쪽 위 구석. 크기는 별 그림과 같다 */
const STARS = { top: 10, fromRight: 12, width: 14, gap: 6 } as const;

/** 방금 한 것이 어땠는지 알려 주는 말 */
export interface Verdict {
  readonly text: string;
  readonly color: string;
}

export interface PrepFrame {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  /** 별을 받았는지를 왼쪽부터 차례로. 모자라면 빈 별이다 */
  readonly showStars: (earned: readonly boolean[]) => void;
  /** 할 말이 없으면 null */
  readonly showVerdict: (verdict: Verdict | null) => void;
}

/** 놀이판과 하는 법과 별. 놀이마다 다른 그림은 이 위에 얹는다 */
export function addPrepFrame(
  scene: Phaser.Scene,
  rect: Rect,
  {
    id,
    starCount,
    verdictAt,
  }: {
    readonly id: PrepId;
    readonly starCount: number;
    /** 판 위쪽 가운데에서부터 잰다 */
    readonly verdictAt: { readonly fromCenterX: number; readonly y: number };
  },
): PrepFrame {
  const centerX = rectCenterX(rect);
  const panel = scene.add.graphics();
  drawPanel(panel, rect, 'card');
  const hint = addPixelText(scene, {
    x: centerX,
    y: rect.top + HINT_Y,
    text: PREP_HINTS[id],
    color: TEXT_COLORS.normal,
    align: 'center',
  });
  const verdictLabel = addPixelText(scene, {
    x: centerX + verdictAt.fromCenterX,
    y: rect.top + verdictAt.y,
    text: '',
    color: TEXT_COLORS.normal,
    align: 'center',
  });
  const starStep = STARS.width + STARS.gap;
  const starsLeft = rect.left + rect.width - STARS.fromRight + STARS.gap - starCount * starStep;
  const stars = Array.from({ length: starCount }, (_, index) => {
    const x = starsLeft + index * starStep;
    return scene.add.image(x, rect.top + STARS.top, SPRITE_KEYS.starEmpty).setOrigin(0);
  });
  return {
    parts: [panel, hint, verdictLabel, ...stars],
    showVerdict: (verdict) => showVerdict(verdictLabel, verdict),
    showStars: (earned) => {
      stars.forEach((star, index) => {
        star.setTexture(earned[index] ? SPRITE_KEYS.starFull : SPRITE_KEYS.starEmpty);
      });
    },
  };
}

/** 말이 달라졌을 때만 바꾼다. 글자색을 바꾸면 글자를 새로 그린다 */
function showVerdict(label: PixelText, verdict: Verdict | null): void {
  const text = verdict?.text ?? '';
  if (label.text === text) return;
  label.setText(text);
  if (verdict) label.setColor(verdict.color);
}
