/** 골목 위에 잠깐 얹는 것. 대화창, 고르는 버튼, 놀이 판, 오늘의 준비 */
export interface Overlay {
  update(deltaMs: number): void;
  destroy(): void;
}
