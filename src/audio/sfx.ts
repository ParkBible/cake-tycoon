import {
  parseDrumSteps,
  parseToneSteps,
  semitoneRatio,
  splitSteps,
  type DrumChannel,
  type ToneChannel,
} from './notation';
import type { NotePlayer } from './synth';

/** 효과음은 짧아서 마디로 나누지 않고 칸을 한 줄로 쭉 적는다 */
interface StepLine {
  readonly steps: string;
}

export type SfxTrack =
  | (Pick<ToneChannel, 'kind' | 'wave' | 'volume'> & StepLine)
  | (Pick<DrumChannel, 'kind' | 'volume'> & StepLine);

export interface Sfx {
  /** 음악 듣기 화면에 보이는 이름 */
  readonly label: string;
  /** 칸 하나의 길이(초) */
  readonly stepSec: number;
  /** 게임에서 골라 쓰는 높낮이(반음). 없으면 늘 악보 그대로 낸다 */
  readonly semitones?: readonly number[];
  readonly tracks: readonly SfxTrack[];
}

/** 효과음을 startSec에 예약한다. semitones를 주면 그 반음만큼 높인다. 드럼은 그대로다 */
export function scheduleSfx(
  player: NotePlayer,
  { stepSec, tracks }: Sfx,
  startSec: number,
  semitones = 0,
): void {
  for (const track of tracks) {
    const steps = splitSteps(track.steps);
    if (track.kind === 'tone') {
      for (const { step, length, frequency } of parseToneSteps(steps)) {
        player.playTone({
          wave: track.wave,
          frequencyHz: frequency * semitoneRatio(semitones),
          startSec: startSec + step * stepSec,
          durationSec: length * stepSec,
          volume: track.volume,
        });
      }
    } else {
      for (const { step, drums } of parseDrumSteps(steps)) {
        for (const drum of drums) player.playDrum(drum, startSec + step * stepSec, track.volume);
      }
    }
  }
}

/** 마지막 칸까지의 길이(초) */
export function sfxDurationSec({ stepSec, tracks }: Sfx): number {
  return Math.max(...tracks.map((track) => splitSteps(track.steps).length)) * stepSec;
}
