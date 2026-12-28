import Phaser from 'phaser';
import { FONT_FAMILY, FONT_SIZE } from '../config';
import { binarizeAlpha } from '../display/binarizeAlpha';

/** 이만큼 이상 불투명하면 글자, 그보다 옅으면 배경으로 본다 */
const ALPHA_THRESHOLD = 128;

const ORIGIN_X = { left: 0, center: 0.5, right: 1 } as const;

export interface PixelTextOptions {
  x: number;
  y: number;
  text: string;
  color: string;
  /** 정수 배율. 글자 크기 자체를 키우면 다시 흐려지므로 크게 쓸 때는 이걸 쓴다 */
  scale?: number;
  /** x가 글자의 왼쪽·가운데·오른쪽 중 어디인지. 여러 줄이면 줄끼리도 그쪽에 맞춘다. y는 늘 글자 위쪽이다 */
  align?: keyof typeof ORIGIN_X;
}

/**
 * 픽셀 폰트 전용 글자. 게임 안의 글자는 모두 이걸로 만든다.
 *
 * 브라우저는 캔버스에 글자를 그릴 때 가장자리를 반투명하게 번지게 그려서 픽셀 폰트가 흐려진다.
 * 갈무리를 12px로 정수 좌표에 그린 뒤 반투명 픽셀을 잘라 내면 비트맵 원본(BDF)과 픽셀까지 똑같아진다.
 */
export class PixelText extends Phaser.GameObjects.Text {
  constructor(
    scene: Phaser.Scene,
    { x, y, text, color, scale = 1, align = 'left' }: PixelTextOptions,
  ) {
    super(scene, x, y, text, {
      fontFamily: FONT_FAMILY,
      fontSize: `${FONT_SIZE}px`,
      color,
      align,
    });
    this.setScale(scale);
    this.setOrigin(ORIGIN_X[align], 0);
  }

  /**
   * 폭에 맞게 나눈 줄들. 화면에 보이던 글자는 그대로 둔다.
   * 나누는 폭을 풀어 두지 않으면, 나눈 줄을 이어서 다시 넣을 때 한 번 더 나눈다
   */
  wrapLines(text: string, width: number): string[] {
    this.setWordWrapWidth(width);
    const lines = this.getWrappedText(text);
    this.setWordWrapWidth(null);
    return lines;
  }

  override updateText(): this {
    super.updateText();

    const { width, height } = this.canvas;
    // 빈 글자면 캔버스 크기가 0이라 읽을 픽셀이 없다
    if (width === 0 || height === 0) return this;
    const image = this.context.getImageData(0, 0, width, height);
    binarizeAlpha(image.data, ALPHA_THRESHOLD);
    this.context.putImageData(image, 0, 0);

    // 부모가 번진 상태로 이미 GPU에 올려 둔 텍스처를 잘라 낸 결과로 바꿔 올린다
    if (this.renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer) {
      this.frame.source.glTexture = this.renderer.canvasToTexture(
        this.canvas,
        this.frame.source.glTexture ?? undefined,
        true,
      );
    }
    return this;
  }
}

export function addPixelText(scene: Phaser.Scene, options: PixelTextOptions): PixelText {
  return scene.add.existing(new PixelText(scene, options));
}
