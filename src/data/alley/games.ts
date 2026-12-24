import type { PrepId } from './prep';

// 동네 일을 하면서 하는 짧은 놀이. 어느 것도 실패하지 않고, 서툴면 조금 더 걸릴 뿐이다.
// 능력치마다 노는 법이 다르다. 체력은 힘껏 밀거나 달리고, 손재주는 때를 맞춘다. 다정함은 할 말을 고른다

/** 이만큼 애쓰면 서툴러도 해낸 것으로 친다. 때를 못 맞춰서 골목에 갇히는 사람이 없어야 한다 */
export const GAME_LIMIT_MS = 15_000;

/** 연달아 눌러서 끝까지 채운다 */
export interface PushRules {
  /** 한 번 누를 때 차는 만큼. 1이면 가득 찬다 */
  readonly perPush: number;
  /** 가만히 있으면 1초에 이만큼 준다 */
  readonly drainPerSec: number;
}

/** 오가는 바늘이 칸에 들어왔을 때 누른다 */
export interface TimingRules {
  /** 바늘이 한쪽 끝에서 다른 쪽 끝까지 가는 시간 */
  readonly sweepMs: number;
  /** 차례로 맞힐 칸. 길이 전체를 1로 보고 가운데 자리와 폭을 적는다 */
  readonly targets: readonly { readonly center: number; readonly width: number }[];
}

/** 달리면서 물웅덩이를 뛰어넘는다. 길이는 골목 좌표(street.ts)와 같다 */
export interface RunRules {
  readonly fromX: number;
  readonly toX: number;
  readonly speedPxPerSec: number;
  readonly jumpMs: number;
  readonly jumpHeight: number;
  readonly puddleWidth: number;
  /** 밟으면 이만큼 느려진 채로 잠깐 달린다 */
  readonly splash: { readonly speedScale: number; readonly durationMs: number };
  /** 날마다 웅덩이 자리가 다르다. 첫날부터 차례로 */
  readonly puddlesByDay: readonly (readonly number[])[];
}

export const PUSH_GAMES = {
  boxes: { perPush: 0.12, drainPerSec: 0.16 },
  truck: { perPush: 0.09, drainPerSec: 0.16 },
} as const satisfies Readonly<Record<string, PushRules>>;

export const TIMING_GAMES = {
  button: {
    sweepMs: 1100,
    targets: [
      { center: 0.5, width: 0.26 },
      { center: 0.3, width: 0.24 },
      { center: 0.7, width: 0.22 },
    ],
  },
  pot: {
    sweepMs: 1000,
    targets: [
      { center: 0.65, width: 0.22 },
      { center: 0.35, width: 0.2 },
      { center: 0.55, width: 0.18 },
    ],
  },
  sign: {
    sweepMs: 900,
    targets: [
      { center: 0.4, width: 0.18 },
      { center: 0.7, width: 0.16 },
      { center: 0.5, width: 0.14 },
    ],
  },
} as const satisfies Readonly<Record<string, TimingRules>>;

export const RUN_GAME: RunRules = {
  fromX: 724,
  toX: 190,
  speedPxPerSec: 96,
  jumpMs: 560,
  jumpHeight: 24,
  puddleWidth: 26,
  splash: { speedScale: 0.4, durationMs: 500 },
  puddlesByDay: [
    [630, 520, 400, 290],
    [640, 560, 440, 350, 260],
    [650, 570, 480, 400, 330, 250],
  ],
};

export type PushGameId = keyof typeof PUSH_GAMES;
export type TimingGameId = keyof typeof TIMING_GAMES;
/** 대본에서 시키는 놀이 전부. 차 우리기의 규칙은 brewing.ts에, 재료 손질의 규칙은 prep.ts에 있다 */
export type AlleyGameId = PushGameId | TimingGameId | 'run' | 'brew' | PrepId;

/** 놀이를 하는 동안 화면에 적어 두는 말 */
export const GAME_HINTS: Readonly<Record<'push' | 'timing' | 'run' | 'brew', string>> = {
  push: '빠르게 눌러서 힘을 모아요!',
  timing: '바늘이 노란 칸에 왔을 때 눌러요!',
  run: '누르면 폴짝! 물웅덩이를 뛰어넘어요!',
  brew: '바라는 빛깔이 되면 눌러서 찻잎을 건져요!',
};
