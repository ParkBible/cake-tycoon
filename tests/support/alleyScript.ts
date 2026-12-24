import type { AlleyLine, AlleyStep } from '../../src/data/alley/script';

/** 대본에 적힌 말 전부. 걸으면서 하는 말과, 무엇을 고르든 이어지는 말까지 들어 있다 */
export function linesIn(steps: readonly AlleyStep[]): AlleyLine[] {
  return steps.flatMap((step) => {
    if (step.kind === 'talk' || step.kind === 'walk') return step.lines;
    return step.kind === 'ask' ? linesIn(step.options.flatMap((option) => option.steps)) : [];
  });
}

/** 대본에서 민구가 고르는 말 */
export function choicesIn(steps: readonly AlleyStep[]): string[] {
  return steps.flatMap((step) => {
    return step.kind === 'ask' ? step.options.map(({ label }) => label) : [];
  });
}
