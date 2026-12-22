import { stepSeconds, type Song } from './notation';
import { MASTER_VOLUME, SongScore } from './songPlayer';
import { ChipSynth } from './synth';

const SAMPLE_RATE = 44_100;
/** 마지막 음의 꼬리까지 담으려고 조금 더 그린다 */
const TAIL_S = 0.5;

export interface SongLevels {
  readonly seconds: number;
  /** 가장 큰 순간의 크기. 1을 넘으면 소리가 깨진다 */
  readonly peak: number;
  /** 평균 크기. 너무 작으면 거의 안 들린다 */
  readonly rms: number;
}

/**
 * 곡 한 바퀴를 실제로 듣지 않고 미리 그려 보고 소리 크기를 잰다.
 * Claude는 소리를 들을 수 없어서, 깨지거나 안 들리는지만이라도 숫자로 확인하려고 쓴다.
 */
export async function measureSong(song: Song, bpm = song.bpm): Promise<SongLevels> {
  const score = new SongScore(song);
  const step = stepSeconds(bpm, song.stepsPerBar);
  const seconds = score.lengthSteps * step + TAIL_S;
  const context = new OfflineAudioContext(1, Math.ceil(seconds * SAMPLE_RATE), SAMPLE_RATE);
  const master = context.createGain();
  master.gain.value = MASTER_VOLUME;
  master.connect(context.destination);

  const synth = new ChipSynth(context, master);
  for (let index = 0; index < score.lengthSteps; index++) {
    score.scheduleStep(synth, index, index * step, bpm);
  }

  const samples = (await context.startRendering()).getChannelData(0);
  let peak = 0;
  let sumOfSquares = 0;
  for (const sample of samples) {
    peak = Math.max(peak, Math.abs(sample));
    sumOfSquares += sample * sample;
  }
  return { seconds, peak, rms: Math.sqrt(sumOfSquares / samples.length) };
}
