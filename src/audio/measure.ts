import { PLAYLIST } from '../data/music/playlist';
import { SFX } from '../data/sfx';
import type { SfxLevels, SongLevels } from './levels';
import type { Song } from './notation';
import { scheduleSfx, sfxDurationSec, type Sfx } from './sfx';
import { createMasterOutput, SongScore } from './songPlayer';
import { ChipSynth } from './synth';

const SAMPLE_RATE = 44_100;
/** 반복 이음새까지 보려고 두 바퀴를 그린다 */
const LOOPS = 2;
/** 마지막 음의 꼬리까지 담으려고 조금 더 그린다 */
const TAIL_SEC = 0.5;
/** 첫 바퀴가 끝나는 곳 앞뒤로 이만큼을 이음새로 본다 */
const SEAM_HALF_WINDOW_SEC = 0.2;

function rmsOf(samples: Float32Array): number {
  let sumOfSquares = 0;
  for (const sample of samples) sumOfSquares += sample * sample;
  return Math.sqrt(sumOfSquares / Math.max(1, samples.length));
}

function peakOf(samples: Float32Array): number {
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  return peak;
}

/** 소리를 스피커로 내지 않고 seconds만큼 미리 그린다 */
async function renderSamples(
  seconds: number,
  schedule: (synth: ChipSynth) => void,
): Promise<Float32Array> {
  const context = new OfflineAudioContext(1, Math.ceil(seconds * SAMPLE_RATE), SAMPLE_RATE);
  schedule(new ChipSynth(context, createMasterOutput(context)));
  return (await context.startRendering()).getChannelData(0);
}

/**
 * 곡을 실제로 듣지 않고 두 바퀴 미리 그려 보고 소리 크기를 잰다.
 * Claude는 소리를 들을 수 없어서, 깨지거나 안 들리거나 이음새에서 끊기는지만이라도 숫자로 확인한다.
 */
export async function measureSong(song: Song, bpm: number, label: string): Promise<SongLevels> {
  const score = new SongScore(song);
  const stepSec = score.stepDurationSec(bpm);
  const loopSec = score.lengthSteps * stepSec;
  const samples = await renderSamples(loopSec * LOOPS + TAIL_SEC, (synth) => {
    for (let step = 0; step < score.lengthSteps * LOOPS; step++) {
      score.scheduleStep(synth, step, step * stepSec, bpm);
    }
  });
  const played = samples.subarray(0, Math.floor(loopSec * LOOPS * SAMPLE_RATE));
  const seamStart = Math.floor((loopSec - SEAM_HALF_WINDOW_SEC) * SAMPLE_RATE);
  const seamEnd = Math.floor((loopSec + SEAM_HALF_WINDOW_SEC) * SAMPLE_RATE);

  return {
    label,
    loopSec,
    peak: peakOf(samples),
    rms: rmsOf(played),
    seamRms: rmsOf(samples.subarray(seamStart, seamEnd)),
  };
}

/** 재생 목록의 모든 곡을 모든 템포로 잰다 */
export async function measurePlaylist(): Promise<SongLevels[]> {
  const results: SongLevels[] = [];
  for (const { song, tempos } of PLAYLIST) {
    for (const tempo of tempos) {
      results.push(
        await measureSong(song, tempo.bpm, `${song.name} (${tempo.label} ${tempo.bpm})`),
      );
    }
  }
  return results;
}

async function measureSfx(sfx: Sfx, semitones: number): Promise<SfxLevels> {
  const samples = await renderSamples(sfxDurationSec(sfx) + TAIL_SEC, (synth) =>
    scheduleSfx(synth, sfx, 0, semitones),
  );
  const label = semitones === 0 ? sfx.label : `${sfx.label} +${semitones}`;
  return { label, peak: peakOf(samples) };
}

/** 모든 효과음을 게임에서 쓰는 높낮이마다 잰다 */
export async function measureAllSfx(): Promise<SfxLevels[]> {
  const results: SfxLevels[] = [];
  const sounds: readonly Sfx[] = Object.values(SFX);
  for (const sfx of sounds) {
    for (const semitones of sfx.semitones ?? [0]) results.push(await measureSfx(sfx, semitones));
  }
  return results;
}
