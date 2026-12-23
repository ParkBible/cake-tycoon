/** 대사를 한 줄씩 넘기고, 한 줄 안에서는 글자를 하나씩 내보낸다 */
export class Dialogue {
  private elapsedMs = 0;

  /** index는 처음 보여 줄 줄. 듣던 말을 이어서 들을 때 준다 */
  constructor(
    private readonly texts: readonly string[],
    private readonly charMs: number,
    private index = 0,
  ) {}

  /** 지금 몇 번째 줄인지. 0부터 센다 */
  get lineIndex(): number {
    return this.index;
  }

  /** 마지막 줄까지 다 넘겼는지 */
  get isFinished(): boolean {
    return this.index >= this.texts.length;
  }

  get visibleText(): string {
    return this.text.slice(0, this.visibleCount);
  }

  get isTyping(): boolean {
    return this.visibleCount < this.text.length;
  }

  update(dtMs: number): void {
    this.elapsedMs += dtMs;
  }

  /** 글자가 나오는 중에 누르면 그 줄을 한 번에 다 보여 주고, 다 나온 뒤에 누르면 다음 줄로 넘어간다 */
  press(): void {
    if (this.isFinished) return;
    if (this.isTyping) {
      this.elapsedMs = this.text.length * this.charMs;
      return;
    }
    this.index += 1;
    this.elapsedMs = 0;
  }

  private get text(): string {
    return this.texts[this.index] ?? '';
  }

  private get visibleCount(): number {
    return Math.min(this.text.length, Math.floor(this.elapsedMs / this.charMs));
  }
}
