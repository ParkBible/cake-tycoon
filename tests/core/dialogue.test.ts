import { describe, expect, it } from 'vitest';
import { Dialogue } from '../../src/core/dialogue';

const CHAR_MS = 40;

describe('Dialogue', () => {
  it('처음에는 비어 있고 시간이 지나면 글자가 하나씩 나온다', () => {
    const dialogue = new Dialogue(['안녕하세요'], CHAR_MS);
    expect(dialogue.visibleText).toBe('');
    dialogue.update(CHAR_MS);
    expect(dialogue.visibleText).toBe('안');
    dialogue.update(CHAR_MS * 2);
    expect(dialogue.visibleText).toBe('안녕하');
    expect(dialogue.isTyping).toBe(true);
  });

  it('다 나오면 누를 때까지 그 줄에서 기다린다', () => {
    const dialogue = new Dialogue(['안녕', '반가워'], CHAR_MS);
    dialogue.update(CHAR_MS * 100);
    expect(dialogue.visibleText).toBe('안녕');
    expect(dialogue.isTyping).toBe(false);
    expect(dialogue.lineIndex).toBe(0);
  });

  it('글자가 나오는 중에 누르면 넘어가지 않고 그 줄을 다 보여 준다', () => {
    const dialogue = new Dialogue(['안녕하세요', '반가워'], CHAR_MS);
    dialogue.update(CHAR_MS);
    dialogue.press();
    expect(dialogue.lineIndex).toBe(0);
    expect(dialogue.visibleText).toBe('안녕하세요');
    expect(dialogue.isTyping).toBe(false);
  });

  it('다 나온 뒤에 누르면 다음 줄이 첫 글자부터 나온다', () => {
    const dialogue = new Dialogue(['안녕', '반가워'], CHAR_MS);
    dialogue.update(CHAR_MS * 100);
    dialogue.press();
    expect(dialogue.lineIndex).toBe(1);
    expect(dialogue.visibleText).toBe('');
    dialogue.update(CHAR_MS);
    expect(dialogue.visibleText).toBe('반');
  });

  it('마지막 줄까지 넘기면 끝나고, 더 눌러도 그대로다', () => {
    const dialogue = new Dialogue(['안녕'], CHAR_MS);
    dialogue.press();
    expect(dialogue.isFinished).toBe(false);
    dialogue.press();
    expect(dialogue.isFinished).toBe(true);
    dialogue.press();
    expect(dialogue.lineIndex).toBe(1);
    expect(dialogue.visibleText).toBe('');
  });

  it('듣던 줄부터 이어서 들을 수 있다', () => {
    const dialogue = new Dialogue(['안녕', '반가워', '잘 가'], CHAR_MS, 1);
    expect(dialogue.lineIndex).toBe(1);
    dialogue.update(CHAR_MS * 100);
    expect(dialogue.visibleText).toBe('반가워');
    dialogue.press();
    expect(dialogue.lineIndex).toBe(2);
  });
});
