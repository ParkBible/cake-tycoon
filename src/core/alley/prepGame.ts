import { PREP_LIMIT_MS, SLICE, WHISK, ZEST, type PrepId } from '../../data/alley/prep';
import { SliceGame, type SliceEvent } from './sliceGame';
import { WhiskGame, type WhiskEvent } from './whiskGame';
import { ZestGame, type ZestEvent } from './zestGame';

export type PrepEvent = WhiskEvent | ZestEvent | SliceEvent;

/** 재료 손질 놀이 하나. 놀이마다 손을 쓰는 법이 달라서, 입력은 화면이 그 놀이에 바로 건넨다 */
export type PrepRun =
  | { readonly id: 'whisk'; readonly game: WhiskGame }
  | { readonly id: 'zest'; readonly game: ZestGame }
  | { readonly id: 'slice'; readonly game: SliceGame };

export function startPrep(id: PrepId): PrepRun {
  switch (id) {
    case 'whisk':
      return { id, game: new WhiskGame(WHISK, PREP_LIMIT_MS) };
    case 'zest':
      return { id, game: new ZestGame(ZEST, PREP_LIMIT_MS) };
    case 'slice':
      return { id, game: new SliceGame(SLICE) };
  }
}
