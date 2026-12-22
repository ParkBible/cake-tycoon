import {
  parseDrumBars,
  parseToneBars,
  songLengthSteps,
  stepSeconds,
  type DrumChannel,
  type DrumEvent,
  type Song,
  type ToneChannel,
  type ToneEvent,
} from './notation';
import type { ChipSynth } from './synth';

/** 모든 채널을 합친 뒤의 전체 소리 크기 */
export const MASTER_VOLUME = 0.7;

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
            byStep: new Map(
              parseToneBars(channel.bars, song.stepsPerBar).map((event) => [event.step, event]),
            ),
          }
        : {
            kind: 'drum',
            id,
            channel,
            byStep: new Map(
              parseDrumBars(channel.bars, song.stepsPerBar).map((event) => [event.step, event]),
            ),
          },
    );
  }

  get channelIds(): string[] {
    return this.channels.map(({ id }) => id);
  }

  /** step번째 칸에서 시작하는 소리를 time초에 예약한다. 꺼 둔 채널은 건너뛴다 */
  scheduleStep(
    synth: ChipSynth,
    step: number,
    time: number,
    bpm: number,
    muted: ReadonlySet<string> = new Set(),
  ): void {
    const seconds = stepSeconds(bpm, this.song.stepsPerBar);
    const loopStep = step % this.lengthSteps;
    for (const scheduled of this.channels) {
      if (muted.has(scheduled.id)) continue;
      if (scheduled.kind === 'tone') {
        const { wave, volume } = scheduled.channel;
        const event = scheduled.byStep.get(loopStep);
        if (event) synth.playTone(wave, event.frequency, time, event.length * seconds, volume);
      } else {
        const event = scheduled.byStep.get(loopStep);
        for (const drum of event?.drums ?? []) {
          synth.playDrum(drum, time, scheduled.channel.volume);
        }
      }
    }
  }
}

/** 미리 예약해 두는 시간. 브라우저 타이머가 조금 늦어도 소리가 끊기지 않게 한다 */
const LOOKAHEAD_S = 0.12;
const TIMER_MS = 25;

/** 곡을 끊김 없이 반복 재생한다. 템포는 재생 중에도 바꿀 수 있다 */
export class SongPlayer {
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextStep = 0;
  private nextTime = 0;
  private currentBpm: number;
  private readonly muted = new Set<string>();

  constructor(
    private readonly context: AudioContext,
    private readonly synth: ChipSynth,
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

  start(): void {
    if (this.timer !== null) return;
    this.nextStep = 0;
    this.nextTime = this.context.currentTime + LOOKAHEAD_S;
    this.timer = setInterval(() => this.scheduleAhead(), TIMER_MS);
    this.scheduleAhead();
  }

  stop(): void {
    if (this.timer === null) return;
    clearInterval(this.timer);
    this.timer = null;
  }

  private scheduleAhead(): void {
    while (this.nextTime < this.context.currentTime + LOOKAHEAD_S) {
      this.score.scheduleStep(
        this.synth,
        this.nextStep,
        this.nextTime,
        this.currentBpm,
        this.muted,
      );
      this.nextTime += stepSeconds(this.currentBpm, this.score.song.stepsPerBar);
      this.nextStep = (this.nextStep + 1) % this.score.lengthSteps;
    }
  }
}
