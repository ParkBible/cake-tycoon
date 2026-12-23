import { PLAYLIST } from '../data/music/playlist';
import { SFX } from '../data/sfx';
import type { SfxLevels, SongLevels } from './levels';
import type { Song } from './notation';
import { scheduleSfx, sfxDurationSec, type Sfx } from './sfx';
import { createMasterOutput, SongScore } from './songPlayer';
import { ChipSynth } from './synth';

const SAMPLE_RATE = 44_100;
/** 반복 이음새까지 보려고, 한 바퀴를 돈 뒤 첫 마디를 한 번 더 그린다 */
const BARS_AFTER_LOOP = 1;
/** 마지막 음의 메아리까지 담으려고 조금 더 그린다 */
const TAIL_SEC = 1;
/** 첫 바퀴가 끝나는 곳 앞뒤로 이만큼을 이음새로 본다 */
const SEAM_HALF_WINDOW_SEC = 0.2;
/**
 * 이보다 높은 소리가 크면 귀를 찌른다고 본다. 배음뿐 아니라 멜로디 음 자체가 너무 높은 것도 잡히게 낮게 잡는다.
 * 바꾸면 check-music.ts의 maxShrillRms도 다시 잡아야 한다
 */
const SHRILL_FROM_HZ = 1000;

/** 왼쪽과 오른쪽 소리 */
type Stereo = readonly Float32Array<ArrayBuffer>[];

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

/** 좌우 가운데 더 큰 쪽. 한쪽 귀에서만 깨지거나 따가워도 잡는다 */
function louderSide(sides: Stereo, measure: (samples: Float32Array) => number): number {
  return Math.max(...sides.map(measure));
}

/** 스피커가 하나인 휴대폰처럼 좌우를 합친다. 합치면서 지워지는 소리가 있으면 평균 크기가 작아진다 */
function mixDown(sides: Stereo): Float32Array {
  const mixed = new Float32Array(sides[0]?.length ?? 0);
  for (const side of sides) side.forEach((sample, i) => (mixed[i] = (mixed[i] ?? 0) + sample));
  return mixed.map((sample) => sample / sides.length);
}

function cut(sides: Stereo, startSec: number, endSec: number): Stereo {
  const [start, end] = [Math.floor(startSec * SAMPLE_RATE), Math.floor(endSec * SAMPLE_RATE)];
  return sides.map((side) => side.subarray(start, end));
}

async function render(context: OfflineAudioContext): Promise<Stereo> {
  const buffer = await context.startRendering();
  return Array.from({ length: buffer.numberOfChannels }, (_, side) => buffer.getChannelData(side));
}

/** 귀를 찌르는 높은 소리만 남긴다. 필터 하나로는 아래쪽 소리가 많이 새어 들어와서 두 번 거른다 */
async function keepShrill(sides: Stereo): Promise<Stereo> {
  const length = Math.max(...sides.map((side) => side.length));
  const context = new OfflineAudioContext(sides.length, length, SAMPLE_RATE);
  const buffer = context.createBuffer(sides.length, length, SAMPLE_RATE);
  sides.forEach((side, index) => buffer.copyToChannel(side, index));
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filters = [context.createBiquadFilter(), context.createBiquadFilter()] as const;
  for (const filter of filters) {
    filter.type = 'highpass';
    filter.frequency.value = SHRILL_FROM_HZ;
  }
  source.connect(filters[0]).connect(filters[1]).connect(context.destination);
  source.start();
  return render(context);
}

/** 이때 이 소리들을 예약한다 */
interface Cue {
  readonly atSec: number;
  readonly schedule: (synth: ChipSynth) => void;
}

/**
 * 소리를 스피커로 내지 않고 seconds만큼 미리 그린다.
 * 긴 곡의 음을 처음에 다 예약하면 기다리는 음까지 매 순간 계산하느라 몇 분씩 걸린다.
 * 그래서 그리다가 잠깐씩 멈추고, 그때 울릴 음만 예약한다
 */
async function renderCues(seconds: number, cues: readonly Cue[]): Promise<Stereo> {
  const context = new OfflineAudioContext(2, Math.ceil(seconds * SAMPLE_RATE), SAMPLE_RATE);
  const synth = new ChipSynth(context, createMasterOutput(context));
  for (const { atSec, schedule } of cues) {
    if (atSec <= 0) schedule(synth);
    else {
      void context.suspend(atSec).then(() => {
        schedule(synth);
        void context.resume();
      });
    }
  }
  return render(context);
}

/**
 * 곡을 실제로 듣지 않고 한 바퀴 조금 넘게 미리 그려 보고 소리 크기를 잰다.
 * Claude는 소리를 들을 수 없어서, 깨지거나 안 들리거나 귀를 찌르거나 이음새에서 끊기는지만이라도 숫자로 확인한다.
 */
export async function measureSong(song: Song, bpm: number, label: string): Promise<SongLevels> {
  const score = new SongScore(song);
  const stepSec = score.stepDurationSec(bpm);
  const loopSec = score.lengthSteps * stepSec;
  const barSec = song.stepsPerBar * stepSec;
  const barCount = score.lengthSteps / song.stepsPerBar + BARS_AFTER_LOOP;
  // 마디마다 한 마디 앞서 예약한다
  const cues = Array.from({ length: barCount }, (_, bar) => ({
    atSec: (bar - 1) * barSec,
    schedule: (synth: ChipSynth) => {
      for (let step = bar * song.stepsPerBar; step < (bar + 1) * song.stepsPerBar; step++) {
        score.scheduleStep(synth, step, step * stepSec, bpm);
      }
    },
  }));
  const sound = await renderCues(barCount * barSec + TAIL_SEC, cues);
  const loop = cut(sound, 0, loopSec);

  return {
    label,
    loopSec,
    peak: louderSide(sound, peakOf),
    rms: rmsOf(mixDown(loop)),
    seamRms: rmsOf(
      mixDown(cut(sound, loopSec - SEAM_HALF_WINDOW_SEC, loopSec + SEAM_HALF_WINDOW_SEC)),
    ),
    shrillRms: louderSide(await keepShrill(loop), rmsOf),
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
  const sound = await renderCues(sfxDurationSec(sfx) + TAIL_SEC, [
    { atSec: 0, schedule: (synth) => scheduleSfx(synth, sfx, 0, semitones) },
  ]);
  const label = semitones === 0 ? sfx.label : `${sfx.label} +${semitones}`;
  return { label, peak: louderSide(sound, peakOf) };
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
