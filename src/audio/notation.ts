// 트래커 방식 악보를 읽는다. 한 마디는 칸(16분음표)을 공백으로 나눈 글자열 하나다.
//   음 이름(C5, F#4) = 새 음, '-' = 앞 음을 이어서, '.' = 쉼
//   드럼 칸은 K(킥)·S(스네어)·h(닫힌 하이햇)·H(열린 하이햇)를 붙여 쓴다 (예: 'KS')

export type Wave = 'pulse12' | 'pulse25' | 'pulse50' | 'triangle';
export type Drum = 'K' | 'S' | 'h' | 'H';
/**
 * 음을 내는 방법.
 *   pluck = 톡 치고 조금 줄어든 채로 버틴다
 *   sing  = pluck처럼 치고, 길게 끌면 노래하듯 끝을 떤다
 *   swell = 서서히 커졌다가 다음 음에 겹치며 서서히 사라진다. 길게 까는 화음에 쓴다
 */
export type Articulation = 'pluck' | 'sing' | 'swell';

/** 채널의 음마다 조금 다르게 겹쳐 울리는 소리. 음을 살짝 어긋내면 두꺼워지고, 늦추면 메아리가 된다 */
export interface Layer {
  /** 원래 음보다 늦게 울리는 칸 수. 칸으로 세서 템포를 바꾸면 같이 빨라진다 */
  readonly delaySteps: number;
  /** 원래 음보다 높은 만큼(반음). 0.1처럼 반음보다 작아도 된다 */
  readonly semitones: number;
  /** 원래 음의 몇 배 크기인지 */
  readonly level: number;
  readonly pan: number;
}

export interface ToneChannel {
  readonly kind: 'tone';
  /** 음악 듣기 화면에 보이는 이름 */
  readonly label: string;
  readonly wave: Wave;
  /** 0~1. 채널끼리 소리 크기를 맞추는 값 */
  readonly volume: number;
  /** 소리가 나는 쪽. 왼쪽 끝이 -1, 오른쪽 끝이 1. 없으면 가운데. 옆으로 옮기면 같은 volume이라도 조금 작아진다 */
  readonly pan?: number;
  /** 없으면 pluck */
  readonly articulation?: Articulation;
  readonly layers?: readonly Layer[];
  readonly bars: readonly string[];
}

export interface DrumChannel {
  readonly kind: 'drum';
  readonly label: string;
  readonly volume: number;
  readonly bars: readonly string[];
}

export type Channel = ToneChannel | DrumChannel;

export interface Song {
  readonly name: string;
  readonly bpm: number;
  /** 한 마디 칸 수. 4/4박자에 16분음표 한 칸이면 16 */
  readonly stepsPerBar: number;
  readonly channels: Readonly<Record<string, Channel>>;
}

export interface ToneEvent {
  readonly step: number;
  /** 몇 칸 동안 울리는지 */
  readonly length: number;
  readonly frequency: number;
}

export interface DrumEvent {
  readonly step: number;
  readonly drums: readonly Drum[];
}

const NOTE_OFFSETS: Readonly<Record<string, number>> = {
  C: -9,
  'C#': -8,
  D: -7,
  'D#': -6,
  E: -5,
  F: -4,
  'F#': -3,
  G: -2,
  'G#': -1,
  A: 0,
  'A#': 1,
  B: 2,
};
const A4_HZ = 440;
const HOLD = '-';
const REST = '.';
const DRUMS: readonly string[] = ['K', 'S', 'h', 'H'];

function isDrum(value: string): value is Drum {
  return DRUMS.includes(value);
}

/** 'A4' → 440 */
export function noteToFrequency(name: string): number {
  return A4_HZ * semitoneRatio(noteToSemitones(name));
}

/** A4에서 반음 몇 개만큼 떨어져 있는지. 'C5' → 3 */
export function noteToSemitones(name: string): number {
  const match = /^([A-G]#?)(\d)$/.exec(name);
  const offset = match?.[1] === undefined ? undefined : NOTE_OFFSETS[match[1]];
  if (!match || offset === undefined) throw new Error(`모르는 음 이름: '${name}'`);
  const octave = Number(match[2]);
  return offset + (octave - 4) * 12;
}

/** noteToSemitones의 반대. 3 → 'C5' */
export function semitonesToNote(semitones: number): string {
  const semitonesFromC4 = semitones - noteToSemitones('C4');
  const octave = 4 + Math.floor(semitonesFromC4 / 12);
  const offset = semitones - (octave - 4) * 12;
  const name = Object.keys(NOTE_OFFSETS).find((key) => NOTE_OFFSETS[key] === offset);
  if (name === undefined) throw new Error(`음 이름으로 바꿀 수 없는 높이: ${semitones}`);
  return `${name}${octave}`;
}

/** 새 음이 시작되는 칸인지. 이어지는 칸과 쉼은 아니다 */
export function isNoteStart(token: string): boolean {
  return token !== HOLD && token !== REST;
}

/** 반음 semitones개만큼 높일 때 주파수에 곱하는 값. 평균율이라 반음마다 2의 12제곱근 배다 */
export function semitoneRatio(semitones: number): number {
  return 2 ** (semitones / 12);
}

/** 악보 한 줄을 칸으로 나눈다 */
export function splitSteps(line: string): string[] {
  return line.trim().split(/\s+/);
}

function splitBars(bars: readonly string[], stepsPerBar: number): string[] {
  return bars.flatMap((bar, index) => {
    const steps = splitSteps(bar);
    if (steps.length !== stepsPerBar) {
      throw new Error(`${index}번째 마디 칸 수 ${steps.length} ≠ ${stepsPerBar}`);
    }
    return steps;
  });
}

/** 음 채널의 칸들을 '어느 칸에서 몇 칸 동안 어떤 음' 목록으로 바꾼다 */
export function parseToneSteps(steps: readonly string[]): ToneEvent[] {
  const events: { step: number; length: number; frequency: number }[] = [];
  steps.forEach((token, step) => {
    if (token === REST) return;
    if (token === HOLD) {
      const last = events.at(-1);
      // 이어 붙일 음이 바로 앞에서 울리고 있을 때만 늘린다. 쉼 뒤의 '-'는 쉼이 이어지는 것
      if (last && last.step + last.length === step) last.length += 1;
      return;
    }
    events.push({ step, length: 1, frequency: noteToFrequency(token) });
  });
  return events;
}

export function parseDrumSteps(steps: readonly string[]): DrumEvent[] {
  return steps.flatMap((token, step) => {
    if (token === REST) return [];
    const drums = [...token];
    if (!drums.every(isDrum)) throw new Error(`${step}번째 칸의 모르는 드럼: '${token}'`);
    return [{ step, drums: drums.filter(isDrum) }];
  });
}

export function parseToneBars(bars: readonly string[], stepsPerBar: number): ToneEvent[] {
  return parseToneSteps(splitBars(bars, stepsPerBar));
}

export function parseDrumBars(bars: readonly string[], stepsPerBar: number): DrumEvent[] {
  return parseDrumSteps(splitBars(bars, stepsPerBar));
}

/** 곡 한 바퀴의 칸 수. 채널마다 마디 수가 다르면 에러를 낸다 */
export function songLengthSteps(song: Song): number {
  const barCounts = new Set(Object.values(song.channels).map((channel) => channel.bars.length));
  if (barCounts.size !== 1) throw new Error(`${song.name}: 채널마다 마디 수가 다르다`);
  const [bars = 0] = barCounts;
  return bars * song.stepsPerBar;
}

/** 칸 하나의 길이(초). 4/4박자에서 한 박을 stepsPerBar/4 칸으로 나눈다 */
export function stepDurationSec(bpm: number, stepsPerBar: number): number {
  return 60 / bpm / (stepsPerBar / 4);
}
