import type Phaser from 'phaser';
import type { Rect } from './rect';

export interface TextInputOptions {
  readonly rect: Rect;
  /** 화면을 읽어 주는 프로그램이 부르는 이름 */
  readonly label: string;
  readonly placeholder: string;
  /** 처음부터 적혀 있는 글자 */
  readonly value: string;
  /** 칠 때마다 못 쓰는 글자를 뺀다 */
  readonly clip: (text: string) => string;
  /** 엔터나 휴대폰 키보드의 완료를 눌렀을 때 */
  readonly onSubmit: () => void;
}

/**
 * 글자를 치는 칸. 한글 조합과 휴대폰 키보드는 브라우저만 다룰 수 있어서 캔버스 위에 진짜 입력창을 올린다.
 * 모양은 index.html의 .text-input에 있다.
 */
export class TextInput {
  private readonly input = document.createElement('input');

  constructor(
    scene: Phaser.Scene,
    { rect, label, placeholder, value, clip, onSubmit }: TextInputOptions,
  ) {
    const { input } = this;
    input.className = 'text-input';
    input.style.width = `${rect.width}px`;
    input.style.height = `${rect.height}px`;
    input.placeholder = placeholder;
    input.value = value;
    input.ariaLabel = label;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.enterKeyHint = 'done';

    const clipValue = () => {
      const clipped = clip(input.value);
      // 값을 다시 넣으면 커서가 맨 끝으로 가서, 정말 달라졌을 때만 넣는다
      if (clipped !== input.value) input.value = clipped;
    };
    // 한글을 조합하는 도중에 값을 바꾸면 글자가 깨져서, 한 글자를 다 만든 뒤에 거른다
    input.addEventListener('input', (event) => {
      if (event instanceof InputEvent && event.isComposing) return;
      clipValue();
    });
    input.addEventListener('compositionend', clipValue);
    // 아이폰은 키보드가 올라올 때 페이지를 밀어 올리고, 닫혀도 되돌려 놓지 않는다
    input.addEventListener('blur', () => window.scrollTo(0, 0));

    // 엔터를 직접 듣지 않고 폼에 맡긴다. 한글 조합을 끝내는 엔터인지는 브라우저가 구분해 준다
    const form = document.createElement('form');
    form.append(input);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      onSubmit();
    });
    scene.add.dom(rect.left, rect.top, form).setOrigin(0, 0);
  }

  get value(): string {
    return this.input.value;
  }

  /** 다 쳤으니 글자는 그대로 보여 주고 더는 못 고치게 한다 */
  lock(value: string): void {
    this.input.value = value;
    this.input.readOnly = true;
    this.input.blur();
  }

  unlock(): void {
    this.input.readOnly = false;
  }

  focus(): void {
    this.input.focus();
  }

  /** 적힌 글자를 모두 골라 둔다. 지우지 않고 바로 쳐도 새 글자로 바뀐다 */
  selectAll(): void {
    this.input.select();
  }
}

/** 글자를 치고 있는 입력창인지. 다 치고 잠근 칸은 아니다 */
export function isTypingInto(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement && !target.readOnly;
}
