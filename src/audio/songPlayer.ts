import {
  parseDrumBars,
  parseToneBars,
  semitoneRatio,
  songLengthSteps,
  stepDurationSec,
  type DrumChannel,
  type DrumEvent,
  type Song,
  type ToneChannel,
  type ToneEvent,
} from './notation';
import { ChipSynth, type NotePlayer, type Tone } from './synth';

/** 모든 채널을 합친 뒤의 전체 소리 크기 */
const MASTER_VOLUME = 0.7;

/** 모든 소리가 모이는 마지막 단. 실시간 재생과 미리 그려 보기가 같은 크기로 나오게 한 곳에서 만든다 */
export function createMasterOutput(context: BaseAudioContext): GainNode {
  const master = context.createGain();
  master.gain.value = MASTER_VOLUME;
  master.connect(context.destination);
  return master;
}

/** 몇 번째 칸에 무엇을 울릴지 미리 펼쳐 둔 채널. kind를 바깥에 둬야 byStep 타입까지 같이 좁혀진다 */
type ScheduledChannel =
  | {
      readonly kind: 'tone';
      readonly id: string;
      readonly channel: ToneChannel;
      readonly byStep: ReadonlyMap<number, ToneEvent>;
    }
  | {
      readonly kind: 'drum';
      readonly id: string;
      readonly channel: DrumChannel;
      readonly byStep: ReadonlyMap<number, DrumEvent>;
    };

/** 곡을 칸 단위로 펼쳐 두고, 칸 하나씩 소리를 예약한다. 실시간 재생과 미리 그려 보기가 같이 쓴다 */
export class SongScore {
  readonly lengthSteps: number;
  private readonly channels: ScheduledChannel[];

  constructor(readonly song: Song) {
    this.lengthSteps = songLengthSteps(song);
    this.channels = Object.entries(song.channels).map(([id, channel]) =>
      channel.kind === 'tone'
        ? {
            kind: 'tone',
            id,
            channel,
            byStep: byStep(parseToneBars(channel.bars, song.stepsPerBar)),
          }
        : {
            kind: 'drum',
            id,
            channel,
            byStep: byStep(parseDrumBars(channel.bars, song.stepsPerBar)),
          },
    );
  }

  /** 음악 듣기 화면에 보여 줄 채널 목록 */
  get channelLabels(): { readonly id: string; readonly label: string }[] {
    return this.channels.map(({ id, channel }) => ({ id, label: channel.label }));
  }

  stepDurationSec(bpm: number): number {
    return stepDurationSec(bpm, this.song.stepsPerBar);
  }

  /** step번째 칸에서 시작하는 소리를 timeSec에 예약한다. 메아리처럼 늦은 겹은 그 뒤에 이어진다. 꺼 둔 채널은 건너뛴다 */
  scheduleStep(
    synth: NotePlayer,
    step: number,
    timeSec: number,
    bpm: number,
    muted: ReadonlySet<string> = new Set(),
  ): void {
    const stepSec = this.stepDurationSec(bpm);
    const loopStep = step % this.lengthSteps;
    for (const scheduled of this.channels) {
      if (muted.has(scheduled.id)) continue;
      if (scheduled.kind === 'tone') {
        const event = scheduled.byStep.get(loopStep);
        if (!event) continue;
        const { wave, volume, pan, articulation, layers = [] } = scheduled.channel;
        const tone: Tone = {
          wave,
          frequencyHz: event.frequency,
          startSec: timeSec,
          durationSec: event.length * stepSec,
          volume,
          pan,
          articulation,
        };
        synth.playTone(tone);
        for (const { delaySteps, semitones, level, pan: layerPan } of layers) {
          synth.playTone({
            ...tone,
            frequencyHz: event.frequency * semitoneRatio(semitones),
            startSec: timeSec + delaySteps * stepSec,
            volume: volume * level,
            pan: layerPan,
          });
        }
      } else {
        const event = scheduled.byStep.get(loopStep);
        for (const drum of event?.drums ?? []) {
          synth.playDrum(drum, timeSec, scheduled.channel.volume);
        }
      }
    }
  }
}

function byStep<T extends { readonly step: number }>(events: readonly T[]): Map<number, T> {
  return new Map(events.map((event) => [event.step, event]));
}

/** 미리 예약해 두는 시간. 휴대폰에서 화면이 잠깐 버벅여 타이머가 늦어도 소리가 끊기지 않게 한다 */
const LOOKAHEAD_SEC = 0.2;
const TIMER_MS = 25;

/** 곡을 끊김 없이 반복 재생한다. 템포는 재생 중에도 바꿀 수 있다 */
export class SongPlayer {
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextStep = 0;
  private nextTimeSec = 0;
  /** 이때부터는 새 음을 울리지 않는다. 먼저 울린 음의 메아리는 조금 더 이어진다 */
  private endSec = Infinity;
  private currentBpm: number;
  private readonly muted = new Set<string>();

  constructor(
    private readonly clock: Pick<BaseAudioContext, 'currentTime'>,
    private readonly synth: NotePlayer,
    private readonly score: SongScore,
  ) {
    this.currentBpm = score.song.bpm;
  }

  get bpm(): number {
    return this.currentBpm;
  }

  get playing(): boolean {
    return this.timer !== null;
  }

  /** 다음 칸부터 새 템포로 이어서 친다. 마감 임박 때 같은 곡을 빠르게 할 때 쓴다 */
  setBpm(bpm: number): void {
    this.currentBpm = bpm;
  }

  isMuted(channelId: string): boolean {
    return this.muted.has(channelId);
  }

  toggleMute(channelId: string): void {
    if (this.muted.has(channelId)) this.muted.delete(channelId);
    else this.muted.add(channelId);
  }

  /** 처음부터 튼다. 이미 울리고 있으면 그대로 둔다 */
  start(): void {
    if (this.playing && this.endSec === Infinity) return;
    this.halt();
    this.nextStep = 0;
    this.nextTimeSec = this.clock.currentTime + LOOKAHEAD_SEC;
    this.endSec = Infinity;
    this.timer = setInterval(() => this.scheduleAhead(), TIMER_MS);
    this.scheduleAhead();
  }

  /** afterSec을 주면 그동안은 계속 울린다. 소리를 서서히 줄이는 동안 곡이 먼저 끊기지 않게 할 때 쓴다 */
  stop(afterSec = 0): void {
    if (afterSec > 0) this.endSec = this.clock.currentTime + afterSec;
    else this.halt();
  }

  private halt(): void {
    if (this.timer === null) return;
    clearInterval(this.timer);
    this.timer = null;
  }

  private scheduleAhead(): void {
    const nowSec = this.clock.currentTime;
    // 타이머가 오래 멈췄다 깨어나면, 밀린 음을 한꺼번에 쏟아 내지 않고 지금부터 이어서 친다
    if (this.nextTimeSec < nowSec) this.nextTimeSec = nowSec;
    while (this.nextTimeSec < Math.min(nowSec + LOOKAHEAD_SEC, this.endSec)) {
      this.score.scheduleStep(
        this.synth,
        this.nextStep,
        this.nextTimeSec,
        this.currentBpm,
        this.muted,
      );
      this.nextTimeSec += this.score.stepDurationSec(this.currentBpm);
      this.nextStep = (this.nextStep + 1) % this.score.lengthSteps;
    }
    if (nowSec >= this.endSec) this.halt();
  }
}

/** 틀 준비가 된 곡 하나. gain은 이 곡만 지나는 길이라, 여기만 닫으면 미리 예약해 둔 음까지 같이 조용해진다 */
export interface SongPlayback {
  readonly player: SongPlayer;
  readonly gain: GainNode;
}

/** 곡마다 소리 길을 새로 만들어 destination에 잇는다. 아직 틀지는 않는다 */
export function createSongPlayback(
  context: BaseAudioContext,
  destination: AudioNode,
  score: SongScore,
): SongPlayback {
  const gain = context.createGain();
  gain.connect(destination);
  return { player: new SongPlayer(context, new ChipSynth(context, gain), score), gain };
}
