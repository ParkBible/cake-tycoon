import { SEAT_PIECES, type SeatPartId, type SeatPiece } from '../../data/alley/windowSeat';
import type { Place } from './stageLayout';

// 2판의 창가 자리에 무엇이 어디에 놓이는지. 좌표는 stageLayout.ts와 같은 무대 좌표다.
// 1판의 탁자보다 좁고 왼쪽에 있다. 아침에는 바로 옆에 새미가 서는 조리대가 있어서다 (data/alley/rooms.ts)

export interface WindowSeat {
  /** 새로 놓은 것의 수. 앞에서부터 차례로 놓는다 */
  readonly level: number;
  /** "예약" 종이가 서 있는지 */
  readonly isReserved: boolean;
}

export interface SeatPart extends Place {
  readonly id: SeatPartId;
  /** 새로 산 것이면 무엇인지. 처음부터 있던 것이면 null */
  readonly piece: SeatPiece | null;
}

const CENTER_X = 134;
/** 의자는 등받이만 탁자 위로 보인다. 낡은 의자는 탁자 밑으로 다리까지 보인다 */
const CHAIR_SPREAD = 20;
const CHAIR_BOTTOM = 86;
const OLD_CHAIR_BOTTOM = 108;
/** 케이크를 놓을 자리를 비워 두고 탁자 오른쪽 끝에 세운다 */
const CARD: Place = { centerX: 156, bottom: 84 };

const TABLE: Place = { centerX: CENTER_X, bottom: 116 };
/** 상판의 뒤쪽에 놓아야 레이스가 보인다 */
export const SEAT_CAKE_PLACE: Place = { centerX: CENTER_X - 8, bottom: 87 };

/** 사람 뒤에 놓이는 것. 먼저 그린다 */
export function partsBehind({ level }: WindowSeat): readonly SeatPart[] {
  const has = placedAt(level);
  return [
    ...(has('curtain')
      ? [{ id: 'curtain', piece: 'curtain', centerX: 118, bottom: 76 } as const]
      : []),
    ...(has('lamp') ? [{ id: 'lamp', piece: 'lamp', centerX: CENTER_X, bottom: 48 } as const] : []),
    ...(has('chairs')
      ? [-1, 1].map((side): SeatPart => ({
          id: 'chair',
          piece: 'chairs',
          centerX: CENTER_X + side * CHAIR_SPREAD,
          bottom: CHAIR_BOTTOM,
        }))
      : [
          {
            id: 'old-chair',
            piece: null,
            centerX: CENTER_X - CHAIR_SPREAD + 2,
            bottom: OLD_CHAIR_BOTTOM,
          } as const,
        ]),
  ];
}

/** 앉은 사람 앞에 놓이는 것 */
export function partsInFront({ level, isReserved }: WindowSeat): readonly SeatPart[] {
  const table: SeatPart = placedAt(level)('table')
    ? { ...TABLE, id: 'table', piece: 'table' }
    : { ...TABLE, id: 'old-table', piece: null };
  return isReserved ? [table, { ...CARD, id: 'card', piece: null }] : [table];
}

const placedAt =
  (level: number) =>
  (piece: SeatPiece): boolean =>
    SEAT_PIECES.indexOf(piece) < level;
