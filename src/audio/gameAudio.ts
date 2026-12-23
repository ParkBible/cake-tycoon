import {
  DEFAULT_SOUND_SETTINGS,
  soundGain,
  type SoundChannel,
  type SoundSettings,
} from '../core/soundSettings';
import { SFX, type SfxId } from '../data/sfx';
import type { Song } from './notation';
import { scheduleSfx } from './sfx';
import { createMasterOutput, SongPlayer, SongScore } from './songPlayer';
import { ChipSynth } from './synth';

/** 소리를 끊거나 크기를 바꾸는 데 들이는 시간. 한순간에 바꾸면 딱 하는 잡음이 난다 */
const SMOOTH_SEC = 0.02;
/** 같은 효과음이 이보다 가까이 겹치면 한 번만 낸다. 손님이 한꺼번에 와도 종소리가 갑자기 커지지 않는다 */
const MIN_REPEAT_SEC = 0.03;

/** 소리를 내는 장치. 배경음과 효과음은 크기를 따로 조절하도록 길을 나눈다 */
interface Output {
  readonly context: AudioContext;
  readonly channels: Readonly<Record<SoundChannel, GainNode>>;
  readonly sfxSynth: ChipSynth;
}

/** 틀고 있는 곡. 아직 소리를 낼 수 없으면 playing은 null */
interface Music {
  readonly song: Song;
  bpm: number;
  playing: { readonly player: SongPlayer; readonly gain: GainNode } | null;
}

export interface SfxOptions {
  readonly delaySec?: number;
  readonly semitones?: number;
}

/**
 * 게임의 모든 소리. 화면이 바뀌어도 곡이 이어지게 화면 바깥에 하나만 둔다.
 * 브라우저는 사람이 한 번 누르기 전에는 소리를 막는다. 그 전에 튼 곡은 기억해 뒀다가 unlock 때 시작한다
 */
class GameAudio {
  private output: Output | null = null;
  private music: Music | null = null;
  private settings: SoundSettings = DEFAULT_SOUND_SETTINGS;
  private isHeld = false;
  private readonly lastSfxSec = new Map<SfxId, number>();

  /** 사람이 한 번이라도 눌러서 소리를 낼 수 있는지 */
  get isUnlocked(): boolean {
    return this.output !== null;
  }

  /** 사람이 화면이나 키를 누른 순간마다 부른다 */
  unlock(): void {
    if (this.isHeld) return;
    if (!this.output) {
      this.output = createOutput(this.settings);
      if (this.music) startMusic(this.output, this.music);
    }
    // 전화가 오거나 해서 휴대폰이 소리를 멈춰 놓았으면 여기서 다시 켜진다
    if (this.output.context.state !== 'running') void this.output.context.resume();
  }

  /** 화면이 안 보이는 동안 모든 소리를 멈춰 뒀다가 그 자리에서 이어 간다 */
  setHeld(isHeld: boolean): void {
    if (isHeld === this.isHeld) return;
    this.isHeld = isHeld;
    const context = this.output?.context;
    void (isHeld ? context?.suspend() : context?.resume());
  }

  setVolumes(settings: SoundSettings): void {
    this.settings = settings;
    if (!this.output) return;
    const { context, channels } = this.output;
    for (const channel of ['music', 'sfx'] as const) {
      const gain = soundGain(settings[channel]);
      channels[channel].gain.setTargetAtTime(gain, context.currentTime, SMOOTH_SEC);
    }
  }

  /** 앞 곡을 끊고 새 곡을 튼다. 이미 틀고 있는 곡이면 처음으로 돌아가지 않고 템포만 맞춘다 */
  playMusic(song: Song, bpm = song.bpm): void {
    if (this.music?.song === song) {
      this.music.bpm = bpm;
      this.music.playing?.player.setBpm(bpm);
      return;
    }
    this.stopMusic();
    this.music = { song, bpm, playing: null };
    if (this.output) startMusic(this.output, this.music);
  }

  /** fadeSec 동안 서서히 줄이다가 멈춘다. 안 주면 뚝 끊는다 */
  stopMusic(fadeSec = SMOOTH_SEC): void {
    const playing = this.music?.playing;
    this.music = null;
    if (!playing || !this.output) return;
    const nowSec = this.output.context.currentTime;
    playing.gain.gain.setValueAtTime(1, nowSec);
    playing.gain.gain.linearRampToValueAtTime(0, nowSec + fadeSec);
    playing.player.stop(fadeSec);
  }

  /** 효과음을 한 번 낸다. semitones만큼 높여서 낼 수 있다 */
  playSfx(id: SfxId, { delaySec = 0, semitones = 0 }: SfxOptions = {}): void {
    if (!this.output) return;
    const { context, sfxSynth } = this.output;
    // 멈춰 있을 때 예약하면 다시 켜지는 순간 한꺼번에 쏟아진다.
    // 다만 맨 처음 누른 소리는 켜지기 직전(시계가 아직 0)에 예약되니 버리지 않는다
    if (context.state !== 'running' && context.currentTime > 0) return;
    const startSec = context.currentTime + delaySec;
    if (startSec - (this.lastSfxSec.get(id) ?? -Infinity) < MIN_REPEAT_SEC) return;
    this.lastSfxSec.set(id, startSec);
    scheduleSfx(sfxSynth, SFX[id], startSec, semitones);
  }
}

export const gameAudio = new GameAudio();

function createOutput(settings: SoundSettings): Output {
  const context = new AudioContext();
  const master = createMasterOutput(context);
  const addChannel = (level: number) => {
    const gain = context.createGain();
    gain.gain.value = soundGain(level);
    gain.connect(master);
    return gain;
  };
  const channels = { music: addChannel(settings.music), sfx: addChannel(settings.sfx) };
  return { context, channels, sfxSynth: new ChipSynth(context, channels.sfx) };
}

/** 곡마다 소리 길을 새로 만든다. 끊을 때 이 길만 닫으면, 미리 예약해 둔 음까지 같이 조용해진다 */
function startMusic({ context, channels }: Output, music: Music): void {
  const gain = context.createGain();
  gain.connect(channels.music);
  const player = new SongPlayer(context, new ChipSynth(context, gain), new SongScore(music.song));
  player.setBpm(music.bpm);
  player.start();
  music.playing = { player, gain };
}
