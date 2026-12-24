import type Phaser from 'phaser';
import type { EveningItemId } from '../core/alley/eveningShop';
import type { Journey } from '../core/alley/journey';
import { addCoins } from '../core/economy';
import type { Stroll } from '../core/alley/stroll';
import { parseDayResult, type Day, type DayResult } from '../core/day';
import { isDay } from '../core/save';
import { isRecord } from '../core/validate';
import { STORY_IDS, type StoryId } from '../data/story';
import { UPGRADE_IDS, type UpgradeId } from '../data/upgrades';

// 화면을 옮길 때는 여기 함수만 쓴다. Phaser는 화면에 넘기는 값의 타입을 지켜 주지 않아서,
// 무엇을 넘겨야 하는지는 여기서 정하고 받는 쪽은 확인하고 쓴다.

/** 1판은 날짜를 골라서 하고, 2판은 골목에서 날이 흘러간다. 2판을 다 만들면 1판 자리를 대신한다 */
export type Edition = 'first' | 'second';

/** 타이틀 화면에 넘기는 값 */
export interface TitleRequest {
  /** 어느 판을 시작하거나 이어서 할지 */
  readonly edition: Edition;
  /** '처음부터 할까요?'라고 묻는 중인지 */
  readonly isConfirmingErase: boolean;
}

/** 이야기 화면에 넘기는 값 */
export interface StoryRequest {
  readonly story: StoryId;
  /** 새 게임을 시작하면서 보는 인트로인지 */
  readonly isNewGame: boolean;
  /** 보던 대사. 0부터 센다. 대사 수와 같으면 다 본 것이다. 화면을 돌려서 새로 만들 때만 있다 */
  readonly resumeIndex: number | null;
}

/** 이름 짓기 화면에 넘기는 값 */
export interface ShopNameRequest {
  /** 새 게임을 시작하면서 처음 짓는지 */
  readonly isNewGame: boolean;
  /** 치던 이름. 화면을 돌려서 새로 만들 때만 있다 */
  readonly draft: ShopNameDraft | null;
}

export interface ShopNameDraft {
  readonly name: string;
  /** 정하기를 누르고 새미가 되묻는 중이었는지 */
  readonly isConfirming: boolean;
}

/** 상점 화면에 넘기는 값 */
export interface ShopRequest {
  /** 상점에서 나와 바로 시작할 날. 다음 날이 안 열렸으면 방금 한 날이다 */
  readonly day: number;
  /** 처음부터 골라 둘 업그레이드 */
  readonly upgrade: UpgradeId | null;
}

/** 장사 화면이 Day 말고도 들고 있는 것 */
export interface GameProgressState {
  readonly selectedPlate: number | null;
  /** 문 열기 전에 새미가 하는 말 중 지금 듣는 줄. 0부터 센다. 할 말이 없거나 다 들었으면 null */
  readonly talkIndex: number | null;
  /** 문을 열어서 하루의 시간이 흐르고 있었는지 */
  readonly isRunning: boolean;
  /** 개발용 배속 */
  readonly speed: number;
}

/**
 * 하던 장사. 화면을 돌려서 새로 만들 때만 장사 화면이 자기 자신에게 넘긴다.
 * 받는 쪽이 진짜 하던 장사인지 instanceof로 확인할 수 있게 클래스로 둔다
 */
export class GameProgress {
  constructor(
    readonly day: Day,
    readonly state: GameProgressState,
  ) {}
}

/**
 * 2판에서 하루하루 이어지는 기록. 저장된 것(storage/journeyStore.ts)은 타이틀에서 이어 할 때만 읽고, 그 뒤로는 화면끼리 넘긴다.
 * 이것이 있으면 골목을 다녀온 날이고, 없으면 날짜를 골라 하는 1판의 장사다
 */
export class JourneyPass {
  constructor(readonly journey: Journey) {}
}

/** 저녁에 가게를 키우는 화면에 넘기는 값 */
export interface EveningShopRequest {
  /** 오늘 번 돈까지 챙긴 기록 */
  readonly pass: JourneyPass;
  /** 설명을 듣고 있던 것 */
  readonly selected: EveningItemId | null;
}

/** 저녁 이야기 화면에 넘기는 값 */
export interface EveningRequest {
  readonly pass: JourneyPass;
  /** 보던 대사. StoryRequest의 resumeIndex와 같다 */
  readonly resumeIndex: number | null;
}

/** 하던 산책. 화면을 돌려서 새로 만들 때만 골목 화면이 자기 자신에게 넘긴다 */
export class StrollProgress {
  constructor(
    readonly stroll: Stroll,
    /** 듣던 대사. 0부터 센다 */
    readonly talkIndex: number,
  ) {}
}

/** 돌려서 새로 만들어도 하던 데서 이어지는 화면. 넘긴 값은 처음 열 때처럼 init이 받는다 */
export interface ResumableScene {
  resumeData(): object;
}

export function goToTitle({ scene }: Phaser.Scene, edition: Edition = 'first'): void {
  // 안 넘기면 Phaser가 지난번 값을 다시 넘겨서, 돌렸던 확인 창이 또 뜬다
  const request: TitleRequest = { edition, isConfirmingErase: false };
  scene.start('Title', request);
}

/** 기록을 지우고 처음부터 할지 타이틀에서 묻는다 */
export function goToEraseConfirm({ scene }: Phaser.Scene, edition: Edition): void {
  const request: TitleRequest = { edition, isConfirmingErase: true };
  scene.start('Title', request);
}

export function goToDaySelect({ scene }: Phaser.Scene): void {
  scene.start('DaySelect');
}

/** journey를 넘기면 골목에서 준비한 것이 더해진 장사를 한다 */
export function goToGame(
  { scene }: Phaser.Scene,
  day: number,
  journey: Journey | null = null,
): void {
  scene.start('Game', { day, pass: passFor(journey) });
}

/**
 * 하던 날을 처음부터 다시 한다. 방금 들은 새미의 설명은 건너뛴다.
 * finished는 이미 끝까지 한 그날 장사. 다시 하다가 그만두면 그 정산으로 돌아간다
 */
export function restartGame(
  { scene }: Phaser.Scene,
  day: number,
  journey: Journey | null = null,
  finished: DayResult | null = null,
): void {
  scene.start('Game', { day, isRestart: true, pass: passFor(journey), finished });
}

export function goToResult(
  { scene }: Phaser.Scene,
  day: number,
  result: DayResult,
  journey: Journey | null = null,
): void {
  scene.start('Result', { day, result, pass: passFor(journey) });
}

export function goToAlley({ scene }: Phaser.Scene, journey: Journey): void {
  scene.start('Alley', { pass: passFor(journey) });
}

/** 장사가 끝난 뒤의 저녁. 오늘 번 돈(earned)을 챙겨서 가게부터 키운다 */
export function goToEvening({ scene }: Phaser.Scene, journey: Journey, earned: number): void {
  const pass = new JourneyPass(addCoins(journey, earned));
  const request: EveningShopRequest = { pass, selected: null };
  scene.start('EveningShop', request);
}

/** 가게를 다 키우고 문을 닫은 뒤의 이야기 */
export function goToEveningStory({ scene }: Phaser.Scene, journey: Journey): void {
  const request: EveningRequest = { pass: new JourneyPass(journey), resumeIndex: null };
  scene.start('Evening', request);
}

/** 만들어 둔 마지막 날까지 다 지냈을 때 */
export function goToAlleyEnd({ scene }: Phaser.Scene, journey: Journey): void {
  scene.start('AlleyEnd', { pass: passFor(journey) });
}

const passFor = (journey: Journey | null): JourneyPass | null =>
  journey && new JourneyPass(journey);

/** 처음부터 시작한다. 인트로를 보고 가게 이름을 지으면 바로 첫날 장사로 이어진다 */
export function startNewGame({ scene }: Phaser.Scene): void {
  const request: StoryRequest = { story: 'intro', isNewGame: true, resumeIndex: null };
  scene.start('Story', request);
}

/** 이름을 짓고 나면 새 게임은 첫날 장사로, 하던 게임은 날짜 고르기로 간다 */
export function goToShopName(
  { scene }: Phaser.Scene,
  { isNewGame }: Pick<ShopNameRequest, 'isNewGame'>,
): void {
  const request: ShopNameRequest = { isNewGame, draft: null };
  scene.start('ShopName', request);
}

/** 다 보고 나면 날짜 고르기로 간다 */
export function goToStory({ scene }: Phaser.Scene, story: StoryId): void {
  const request: StoryRequest = { story, isNewGame: false, resumeIndex: null };
  scene.start('Story', request);
}

export function goToStoryList({ scene }: Phaser.Scene): void {
  scene.start('StoryList');
}

export function goToShop({ scene }: Phaser.Scene, startDay: number): void {
  const request: ShopRequest = { day: startDay, upgrade: null };
  scene.start('Shop', request);
}

/** 하던 화면을 멈춰 둔 채 그 위에 소리 크기 화면을 띄운다. 장사 중이면 가게 시간도 멈춘다 */
export function openSoundSettings({ scene }: Phaser.Scene): void {
  scene.launch('SoundSettings', { opener: scene.key });
  scene.pause();
}

/**
 * 소리 크기 화면을 닫고 아래에 멈춰 둔 화면으로 돌아간다.
 * 장사가 끝나는 바로 그 순간에 열었으면 아래는 이미 정산 화면이다. 끝난 장사를 되살리지 않는다
 */
export function closeSoundSettings({ scene }: Phaser.Scene, opener: string): void {
  scene.stop();
  if (scene.isPaused(opener)) scene.resume(opener);
}

/**
 * 떠 있는 화면을 지금 화면 모양에 맞춰 새로 만든다. 이어 갈 것이 없는 화면은 처음 열 때 넘겨받은 값을
 * Phaser가 기억했다가 다시 넘겨준다.
 * 소리 크기 화면에 덮여 멈춰 있던 화면은 새로 만든 뒤 다시 멈춘다
 */
export function rebuildScenes({ scene: scenes }: Phaser.Game): void {
  for (const target of scenes.getScenes(false)) {
    const { scene } = target;
    const wasPaused = scene.isPaused();
    if (!wasPaused && !scene.isActive()) continue;
    scenes.start(scene.key, isResumable(target) ? target.resumeData() : undefined);
    if (wasPaused) scenes.pause(scene.key);
  }
}

function isResumable(scene: Phaser.Scene): scene is Phaser.Scene & ResumableScene {
  return 'resumeData' in scene;
}

/** 넘어온 값에서 소리 크기 화면을 연 화면의 이름을 꺼낸다 */
export function readOpener(data: unknown): string | null {
  return isRecord(data) && typeof data.opener === 'string' ? data.opener : null;
}

/** 넘어온 값이 없으면 1판을 처음 연 것으로 본다 */
export function readTitleRequest(data: unknown): TitleRequest {
  if (!isRecord(data)) return { edition: 'first', isConfirmingErase: false };
  return {
    edition: data.edition === 'second' ? 'second' : 'first',
    isConfirmingErase: data.isConfirmingErase === true,
  };
}

/** 넘어온 값에서 날짜를 꺼낸다. 주소의 ?scene= 으로 바로 열면 넘어온 값이 없어서 null이다 */
export function readDay(data: unknown): number | null {
  return isRecord(data) && isDay(data.day) ? data.day : null;
}

/** 넘어온 값에서 골라 둔 업그레이드를 꺼낸다. 아무것도 안 골랐으면 null */
export function readUpgrade(data: unknown): UpgradeId | null {
  return isRecord(data) ? readUpgradeId(data.upgrade) : null;
}

const readUpgradeId = (value: unknown): UpgradeId | null =>
  UPGRADE_IDS.find((id) => id === value) ?? null;

/** 하던 날을 다시 시작한 것인지. 넘어온 값이 없으면 새로 들어온 것으로 본다 */
export function readIsRestart(data: unknown): boolean {
  return isRecord(data) && data.isRestart === true;
}

/** 다시 하기 전에 끝까지 한 그날 장사를 꺼낸다. 처음 하는 장사면 null */
export function readFinished(data: unknown): DayResult | null {
  return isRecord(data) ? parseDayResult(data.finished) : null;
}

/** 넘어온 값에서 하던 장사를 꺼낸다. 새로 시작하는 날이면 null */
export function readProgress(data: unknown): GameProgress | null {
  return isRecord(data) && data.progress instanceof GameProgress ? data.progress : null;
}

/** 넘어온 값에서 2판의 기록을 꺼낸다. 1판의 장사거나 주소로 바로 열었으면 null */
export function readJourney(data: unknown): Journey | null {
  return isRecord(data) && data.pass instanceof JourneyPass ? data.pass.journey : null;
}

export function readEveningShop(data: unknown): EveningShopRequest | null {
  if (!isRecord(data) || !(data.pass instanceof JourneyPass)) return null;
  const selected = data.selected === 'window-seat' ? data.selected : readUpgradeId(data.selected);
  return { pass: data.pass, selected };
}

export function readEvening(data: unknown): EveningRequest | null {
  if (!isRecord(data) || !(data.pass instanceof JourneyPass)) return null;
  const { pass, resumeIndex } = data;
  return { pass, resumeIndex: typeof resumeIndex === 'number' ? resumeIndex : null };
}

/** 넘어온 값에서 하던 산책을 꺼낸다. 새로 시작하는 아침이면 null */
export function readStrollProgress(data: unknown): StrollProgress | null {
  return isRecord(data) && data.progress instanceof StrollProgress ? data.progress : null;
}

/** 넘어온 값이 없으면 하던 게임의 이름을 바꾸러 온 것으로 본다 */
export function readShopNameRequest(data: unknown): ShopNameRequest {
  if (!isRecord(data)) return { isNewGame: false, draft: null };
  return { isNewGame: data.isNewGame === true, draft: readShopNameDraft(data.draft) };
}

function readShopNameDraft(draft: unknown): ShopNameDraft | null {
  if (!isRecord(draft) || typeof draft.name !== 'string') return null;
  return { name: draft.name, isConfirming: draft.isConfirming === true };
}

/** 넘어온 값에서 보여 줄 이야기를 꺼낸다 */
export function readStory(data: unknown): StoryRequest | null {
  if (!isRecord(data)) return null;
  const story = STORY_IDS.find((id) => id === data.story);
  if (!story) return null;
  const resumeIndex = typeof data.resumeIndex === 'number' ? data.resumeIndex : null;
  return { story, isNewGame: data.isNewGame === true, resumeIndex };
}
