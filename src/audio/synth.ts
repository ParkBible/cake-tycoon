import type { Drum, ToneChannel, Wave } from './notation';

// 옛날 게임기 소리 칩(PSG)처럼 펄스파·삼각파·노이즈로 소리를 만든다.
// 실시간(AudioContext)과 미리 그려 보기(OfflineAudioContext) 둘 다에서 돌도록 BaseAudioContext만 쓴다.
// Web Audio는 시간을 초로 다루므로 이 폴더의 시간 값은 모두 초(…Sec)다.

/** 펄스파를 만들 때 쓰는 배음 수. 많을수록 각진 소리가 난다 */
const PULSE_HARMONICS = 32;
/**
 * 음을 높은 쪽으로 갈수록 깎는 필터. 사람 귀는 2~6kHz에 가장 예민한데, 펄스파는 배음이 많아서 그대로 내면 거기에 소리가 몰려 귀를 찌른다.
 * frequencyHz를 낮출수록 둥글어지지만 멜로디의 높은 음까지 작아져서 먹먹해진다.
 * resonanceDb는 frequencyHz에서의 크기다. 0보다 크면 그 언저리가 도리어 튀어나온다
 */
const TONE_LOWPASS = { frequencyHz: 1800, resonanceDb: -6 } as const;
const ATTACK_SEC = 0.004;
const RELEASE_SEC = 0.03;
/** 음이 울리는 동안 처음 크기의 이만큼으로 줄어든다. 통통 튀는 느낌을 준다 */
const SUSTAIN_LEVEL = 0.6;
const DECAY_SEC = 0.08;
/** swell이 다 커질 때까지, 그리고 끝난 뒤 다 사라질 때까지. fallSec이 길면 다음 화음과 반음으로 부딪히는 시간도 길어진다 */
const SWELL = { riseSec: 0.7, fallSec: 0.4 } as const;
/** sing의 떨림. 1초를 못 채우는 음은 떨기 전에 끝난다. 음마다 다 떨면 음이 틀린 것처럼 들린다 */
const VIBRATO = { delaySec: 1, growSec: 0.6, rateHz: 5, depthCents: 12 } as const;
const NOISE_BUFFER_SEC = 1;
/** 지수 곡선은 0까지 못 내려가서 이 값을 끝으로 삼는다 */
const SILENT_GAIN = 0.001;

const PULSE_DUTIES: Readonly<Record<Exclude<Wave, 'triangle'>, number>> = {
  pulse12: 0.125,
  pulse25: 0.25,
  pulse50: 0.5,
};

/** 드럼 소리 설정. 노이즈를 어떤 필터로 거르고 얼마나 짧게 끊을지 */
const NOISE_DRUMS = {
  S: { filter: 'bandpass', frequencyHz: 1500, durationSec: 0.12, gain: 0.6 },
  h: { filter: 'highpass', frequencyHz: 7000, durationSec: 0.04, gain: 0.3 },
  H: { filter: 'highpass', frequencyHz: 6000, durationSec: 0.18, gain: 0.3 },
} as const satisfies Record<Exclude<Drum, 'K'>, object>;
/** 킥은 노이즈 대신 삼각파 음높이를 떨어뜨려 낸다. 옛날 게임기에서 흔히 쓰던 방법 */
const KICK = { startHz: 160, endHz: 40, durationSec: 0.14 } as const;

export interface Tone extends Pick<ToneChannel, 'wave' | 'volume' | 'pan' | 'articulation'> {
  readonly frequencyHz: number;
  readonly startSec: number;
  readonly durationSec: number;
}

/** 음 하나의 크기 변화 */
interface Envelope {
  readonly gain: GainNode;
  /** 여운까지 다 사라지는 시각 */
  readonly silentSec: number;
}

/** 악보를 읽어 소리를 예약하는 쪽에서 쓰는 만큼. 테스트에서는 언제 무엇을 울렸는지만 적는 가짜를 넣는다 */
export type NotePlayer = Pick<ChipSynth, 'playTone' | 'playDrum'>;

export class ChipSynth {
  private readonly pulseWaves = new Map<number, PeriodicWave>();
  private readonly noise: AudioBuffer;
  /** 음이 지나는 길. 드럼은 거치지 않는다. 킥은 원래 낮고, 나머지는 저마다 필터가 있다 */
  private readonly toneOutput: BiquadFilterNode;
  /** 가운데가 아닌 쪽에서 나는 음이 지나는 길 */
  private readonly panners = new Map<number, StereoPannerNode>();

  constructor(
    private readonly context: BaseAudioContext,
    private readonly output: AudioNode,
  ) {
    const { sampleRate } = context;
    this.noise = context.createBuffer(1, sampleRate * NOISE_BUFFER_SEC, sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    this.toneOutput = context.createBiquadFilter();
    this.toneOutput.type = 'lowpass';
    this.toneOutput.frequency.value = TONE_LOWPASS.frequencyHz;
    this.toneOutput.Q.value = TONE_LOWPASS.resonanceDb;
    this.toneOutput.connect(output);
  }

  playTone(tone: Tone): void {
    const { wave, frequencyHz, startSec, durationSec, pan = 0, articulation = 'pluck' } = tone;
    const oscillator = this.context.createOscillator();
    if (wave === 'triangle') {
      oscillator.type = 'triangle';
    } else {
      oscillator.setPeriodicWave(this.pulseWave(PULSE_DUTIES[wave]));
    }
    oscillator.frequency.setValueAtTime(frequencyHz, startSec);

    const { gain, silentSec } =
      articulation === 'swell' ? this.swellEnvelope(tone) : this.pluckEnvelope(tone);
    oscillator.connect(gain).connect(this.toneOutputAt(pan));
    oscillator.start(startSec);
    oscillator.stop(silentSec);
    if (articulation === 'sing' && durationSec > VIBRATO.delaySec) {
      this.addVibrato(oscillator, startSec + VIBRATO.delaySec, silentSec);
    }
  }

  playDrum(drum: Drum, startSec: number, volume: number): void {
    if (drum === 'K') {
      this.playKick(startSec, volume);
      return;
    }
    const sound = NOISE_DRUMS[drum];
    const source = this.context.createBufferSource();
    source.buffer = this.noise;
    const filter = this.context.createBiquadFilter();
    filter.type = sound.filter;
    filter.frequency.setValueAtTime(sound.frequencyHz, startSec);

    const gain = this.silentGain();
    gain.gain.setValueAtTime(volume * sound.gain, startSec);
    gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, startSec + sound.durationSec);
    source.connect(filter).connect(gain).connect(this.output);
    source.start(startSec);
    source.stop(startSec + sound.durationSec);
  }

  private playKick(startSec: number, volume: number): void {
    const endSec = startSec + KICK.durationSec;
    const oscillator = this.context.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(KICK.startHz, startSec);
    oscillator.frequency.exponentialRampToValueAtTime(KICK.endHz, endSec);
    const gain = this.silentGain();
    gain.gain.setValueAtTime(volume, startSec);
    gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, endSec);
    oscillator.connect(gain).connect(this.output);
    oscillator.start(startSec);
    oscillator.stop(endSec);
  }

  private toneOutputAt(pan: number): AudioNode {
    // 패너는 가운데에 둬도 소리를 3dB쯤 줄인다. 효과음과 멜로디까지 작아지지 않게 가운데는 거치지 않는다
    if (pan === 0) return this.toneOutput;
    const cached = this.panners.get(pan);
    if (cached) return cached;
    const panner = this.context.createStereoPanner();
    panner.pan.value = pan;
    panner.connect(this.toneOutput);
    this.panners.set(pan, panner);
    return panner;
  }

  /** 짧게 올라갔다가 조금 줄어서 버티다가, 끝에서 딸깍 소리 없이 내려간다 */
  private pluckEnvelope({ startSec, durationSec, volume }: Tone): Envelope {
    const gain = this.silentGain();
    const endSec = startSec + durationSec;
    gain.gain.setValueAtTime(0, startSec);
    gain.gain.linearRampToValueAtTime(volume, startSec + ATTACK_SEC);
    gain.gain.setTargetAtTime(volume * SUSTAIN_LEVEL, startSec + ATTACK_SEC, DECAY_SEC / 3);
    gain.gain.setValueAtTime(volume * SUSTAIN_LEVEL, endSec);
    gain.gain.linearRampToValueAtTime(0, endSec + RELEASE_SEC);
    return { gain, silentSec: endSec + RELEASE_SEC };
  }

  private swellEnvelope({ startSec, durationSec, volume }: Tone): Envelope {
    const gain = this.silentGain();
    const endSec = startSec + durationSec;
    gain.gain.setValueAtTime(0, startSec);
    gain.gain.linearRampToValueAtTime(volume, startSec + Math.min(SWELL.riseSec, durationSec));
    gain.gain.setValueAtTime(volume, endSec);
    gain.gain.linearRampToValueAtTime(0, endSec + SWELL.fallSec);
    return { gain, silentSec: endSec + SWELL.fallSec };
  }

  /** 음높이를 아주 조금 오르내린다. 폭을 서서히 넓혀서 언제 떨기 시작했는지 티가 안 나게 한다 */
  private addVibrato(oscillator: OscillatorNode, fromSec: number, stopSec: number): void {
    const wobble = this.context.createOscillator();
    wobble.frequency.value = VIBRATO.rateHz;
    const depth = this.silentGain();
    depth.gain.setValueAtTime(0, fromSec);
    depth.gain.linearRampToValueAtTime(VIBRATO.depthCents, fromSec + VIBRATO.growSec);
    wobble.connect(depth).connect(oscillator.detune);
    wobble.start(fromSec);
    wobble.stop(stopSec);
  }

  /** 음량은 처음에 1이라서, 그대로 두면 예약한 음량으로 바뀌기 직전의 소리가 새어 "틱" 하고 튄다 */
  private silentGain(): GainNode {
    const gain = this.context.createGain();
    gain.gain.value = 0;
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
