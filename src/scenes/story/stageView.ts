import { SCREEN_SIZES, STORY_STAGE_SCALE } from '../../config';
import type { BackdropId, SpeakerId, StoryCut } from '../../data/story';
import { FURNITURE, SPOTS } from './stageLayout';

// 세로 화면은 무대보다 좁아서, 봐야 할 사람이 들어오게 무대를 옆으로 민다. 어디까지 밀지 여기서 정한다.
// 보이는 범위는 왼쪽 끝(viewLeft)으로 나타낸다. 가로 화면에는 무대가 다 들어와서 늘 0이다.
// 좌표는 stageLayout.ts와 같은 무대 좌표다

/** 무대에 올릴 것. 이야기의 한 장면에서 대사와 소리를 뺀 것 */
export type StageCut = Pick<StoryCut, 'backdrop' | 'actors' | 'cake' | 'hasCard'>;

const STAGE_WIDTH = SCREEN_SIZES.wide.width / STORY_STAGE_SCALE;
/** 가운데에서 한쪽 끝까지. 가장 넓은 사람 그림에 맞춘다 */
const PERSON_HALF_WIDTH = 24;
const CAKE_HALF_WIDTH = 16;

/** 배경마다 가장 먼저 보여 줄 범위의 왼쪽 끝 */
const HOME_VIEW_LEFT: Readonly<Record<BackdropId, number>> = {
  arena: 70,
  // 병문안 온 새미부터 민구의 침대까지. 옆 침대의 다온은 말할 때 보인다
  ward: 72,
  'shop-front': 70,
  // 이름을 단 간판부터 가게 앞의 까만 차까지
  'night-street': 88,
  // 창가 탁자부터 문까지
  shop: 120,
  // 창문과 창가 자리
  'rainy-night': 74,
  // 창가 자리의 다온부터 문 앞의 새미까지 빠듯하게 들어온다
  'warm-night': 103,
  // 창가 자리부터
  'shop-evening': 84,
};

interface Span {
  readonly left: number;
  readonly right: number;
}

/** 장면이 바뀌었을 때 보여 줄 범위. 모두 들어오면 모두 보여 주고, 넘치면 사람만이라도 보여 준다 */
export function cutViewLeft({ backdrop, actors, cake }: StageCut, viewWidth: number): number {
  const people = actors.map(({ spot }) => personSpan(SPOTS[spot].centerX));
  const { cakePlace } = FURNITURE[backdrop];
  const withCake =
    cake && cakePlace ? [...people, spanAround(cakePlace.centerX, CAKE_HALF_WIDTH)] : people;
  const seen = [withCake, people].map(coveringSpan).find(({ left, right }) => {
    return right - left <= viewWidth;
  });
  const home = HOME_VIEW_LEFT[backdrop];
  return keepOnStage(seen ? moveToShow(home, seen, viewWidth) : home, viewWidth);
}

/** 말하는 사람이 들어올 만큼만 민다. 해설이거나 무대에 없는 사람이 말하면 보던 곳을 그대로 본다 */
export function speakerViewLeft(
  viewLeft: number,
  { actors }: StageCut,
  speaker: SpeakerId | null,
  viewWidth: number,
): number {
  const actor = actors.find(({ person }) => person === speaker);
  if (!actor) return viewLeft;
  const span = personSpan(SPOTS[actor.spot].centerX);
  return keepOnStage(moveToShow(viewLeft, span, viewWidth), viewWidth);
}

/** centerX가 가운데에 오는 범위. 무대 끝에서는 무대 밖이 보이지 않을 만큼만 다가간다 */
export function centeredViewLeft(centerX: number, viewWidth: number): number {
  return keepOnStage(centerX - viewWidth / 2, viewWidth);
}

function personSpan(centerX: number): Span {
  return spanAround(centerX, PERSON_HALF_WIDTH);
}

function spanAround(centerX: number, halfWidth: number): Span {
  return { left: centerX - halfWidth, right: centerX + halfWidth };
}

function coveringSpan(spans: readonly Span[]): Span {
  return {
    left: Math.min(...spans.map(({ left }) => left)),
    right: Math.max(...spans.map(({ right }) => right)),
  };
}

function moveToShow(viewLeft: number, { left, right }: Span, viewWidth: number): number {
  return Math.min(Math.max(viewLeft, right - viewWidth), left);
}

function keepOnStage(viewLeft: number, viewWidth: number): number {
  return Math.min(Math.max(viewLeft, 0), STAGE_WIDTH - viewWidth);
}
