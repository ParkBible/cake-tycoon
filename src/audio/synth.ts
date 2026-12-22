import type { Drum, Wave } from './notation';

// 옛날 게임기 소리 칩(PSG)처럼 펄스파·삼각파·노이즈로 소리를 만든다.
// 실시간(AudioContext)과 미리 그려 보기(OfflineAudioContext) 둘 다에서 돌도록 BaseAudioContext만 쓴다.

/** 펄스파를 만들 때 쓰는 배음 수. 많을수록 각진 소리, 너무 많으면 고음이 따갑다 */
const PULSE_HARMONICS = 32;
const ATTACK_S = 0.004;
const RELEASE_S = 0.03;
/** 음이 울리는 동안 처음 크기의 이만큼으로 줄어든다. 통통 튀는 느낌을 준다 */
const SUSTAIN_LEVEL = 0.6;
const DECAY_S = 0.08;
const NOISE_SECONDS = 1;

const PULSE_DUTIES: Readonly<Record<Exclude<Wave, 'triangle'>, number>> = {
  pulse12: 0.125,
  pulse25: 0.25,
  pulse50: 0.5,
};

/** 드럼 소리 설정. 노이즈를 어떤 필터로 거르고 얼마나 짧게 끊을지 */
const DRUM_SOUNDS = {
  S: { filter: 'bandpass', frequency: 1800, seconds: 0.12, gain: 0.8 },
  h: { filter: 'highpass', frequency: 7000, seconds: 0.04, gain: 0.5 },
  H: { filter: 'highpass', frequency: 6000, seconds: 0.18, gain: 0.45 },
} as const satisfies Record<Exclude<Drum, 'K'>, object>;
const KICK = { startHz: 160, endHz: 40, seconds: 0.14 } as const;

export class ChipSynth {
  private readonly pulseWaves = new Map<number, PeriodicWave>();
  private readonly noise: AudioBuffer;

  constructor(
    private readonly context: BaseAudioContext,
    private readonly output: AudioNode,
  ) {
    this.noise = context.createBuffer(1, context.sampleRate * NOISE_SECONDS, context.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }

  /** start초에 frequency 음을 seconds초 동안 낸다 */
  playTone(
    wave: Wave,
    frequency: number,
    start: number,
    seconds: number,
    volume: number,
    destination: AudioNode = this.output,
  ): void {
    const oscillator = this.context.createOscillator();
    if (wave === 'triangle') {
      oscillator.type = 'triangle';
    } else {
      oscillator.setPeriodicWave(this.pulseWave(PULSE_DUTIES[wave]));
    }
    oscillator.frequency.setValueAtTime(frequency, start);

    const gain = this.envelope(start, seconds, volume);
    oscillator.connect(gain).connect(destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + RELEASE_S);
  }

  playDrum(drum: Drum, start: number, volume: number, destination: AudioNode = this.output): void {
    if (drum === 'K') {
      this.playKick(start, volume, destination);
      return;
    }
    const sound = DRUM_SOUNDS[drum];
    const source = this.context.createBufferSource();
    source.buffer = this.noise;
    const filter = this.context.createBiquadFilter();
    filter.type = sound.filter;
    filter.frequency.setValueAtTime(sound.frequency, start);

    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume * sound.gain, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + sound.seconds);
    source.connect(filter).connect(gain).connect(destination);
    source.start(start);
    source.stop(start + sound.seconds);
  }

  /** 옛날 게임기 킥: 삼각파 음높이를 빠르게 떨어뜨린다 */
  private playKick(start: number, volume: number, destination: AudioNode): void {
    const oscillator = this.context.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(KICK.startHz, start);
    oscillator.frequency.exponentialRampToValueAtTime(KICK.endHz, start + KICK.seconds);
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + KICK.seconds);
    oscillator.connect(gain).connect(destination);
    oscillator.start(start);
    oscillator.stop(start + KICK.seconds);
  }

  /** 짧게 올라갔다가 조금 줄어서 버티다가, 끝에서 딸깍 소리 없이 내려간다 */
  private envelope(start: number, seconds: number, volume: number): GainNode {
    const gain = this.context.createGain();
    const end = start + seconds;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + ATTACK_S);
    gain.gain.setTargetAtTime(volume * SUSTAIN_LEVEL, start + ATTACK_S, DECAY_S / 3);
    gain.gain.setValueAtTime(volume * SUSTAIN_LEVEL, end);
    gain.gain.linearRampToValueAtTime(0, end + RELEASE_S);
    return gain;
  }

  /** 듀티비(위로 있는 시간 비율)가 duty인 펄스파. 푸리에 급수로 만든다 */
  private pulseWave(duty: number): PeriodicWave {
    const cached = this.pulseWaves.get(duty);
    if (cached) return cached;
    const real = new Float32Array(PULSE_HARMONICS + 1);
    const imag = new Float32Array(PULSE_HARMONICS + 1);
    for (let n = 1; n <= PULSE_HARMONICS; n++) {
      real[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    }
    const wave = this.context.createPeriodicWave(real, imag);
    this.pulseWaves.set(duty, wave);
    return wave;
  }
}
