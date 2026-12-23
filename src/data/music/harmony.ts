import { isNoteStart, noteToSemitones, semitonesToNote, splitSteps } from '../../audio/notation';

/** 이보다 가까우면 멜로디와 부딪혀 탁하게 들린다. 단3도 */
const MIN_GAP_SEMITONES = 3;
const OCTAVE = 12;

/**
 * 멜로디와 같은 리듬으로 아래에서 따라 부르는 둘째 목소리를 만든다. 멜로디를 고치면 알아서 따라온다.
 * 음마다 그때 울리는 화음에서 멜로디 바로 아래 음을 고른다. 한 마디에 화음이 둘일 수 있어서 반 마디씩 본다
 */
export function harmonyBelow(melody: readonly string[], chords: readonly string[]): string[] {
  if (melody.length !== chords.length) throw new Error('멜로디와 화음의 마디 수가 다르다');
  return melody.map((bar, index) => {
    const chordSteps = splitSteps(chords[index] ?? '');
    const half = chordSteps.length / 2;
    const [firstHalf, secondHalf] = [chordSteps.slice(0, half), chordSteps.slice(half)];
    return splitSteps(bar)
      .map((token, step) =>
        isNoteStart(token) ? noteBelow(token, step < half ? firstHalf : secondHalf) : token,
      )
      .join(' ');
  });
}

function noteBelow(note: string, chordSteps: readonly string[]): string {
  const chord = chordSteps.filter(isNoteStart).map(noteToSemitones);
  const highest = noteToSemitones(note) - MIN_GAP_SEMITONES;
  // 화음의 음마다, 옥타브를 옮겨서 highest를 넘지 않는 가장 높은 자리를 찾는다
  const candidates = chord.map((tone) => highest - positiveModulo(highest - tone, OCTAVE));
  if (candidates.length === 0) throw new Error(`${note} 아래에 깔 화음이 없다`);
  return semitonesToNote(Math.max(...candidates));
}

function positiveModulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}
