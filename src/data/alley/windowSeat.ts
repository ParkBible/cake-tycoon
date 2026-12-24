import type { ShopStep } from '../upgrades';

// 다온이 앉을 창가 자리. 낡은 탁자와 의자에서 시작해 저녁마다 번 돈으로 하나씩 바꾼다 (PLAN2.md 4장).
// 장사에는 도움이 안 된다. 돈을 왜 버는지 보여 주는 것이라 오븐이나 접시와 견주게 된다

/** 앞에서부터 차례로 산다 */
export const SEAT_PIECES = ['table', 'chairs', 'curtain', 'lamp'] as const;
export type SeatPiece = (typeof SEAT_PIECES)[number];

/** 창가에 놓이는 그림 (art/sprites/stage/windowSeat.ts). old-로 시작하는 것은 새것을 사면 치운다 */
export const SEAT_PART_IDS = [
  'old-chair',
  'old-table',
  'card',
  'table',
  'chair',
  'curtain',
  'lamp',
] as const;
export type SeatPartId = (typeof SEAT_PART_IDS)[number];

/** 민구가 창가 자리를 비워 두는 1일차 저녁 이야기를 본 다음 날부터 판다 */
export const SEAT_FROM_DAY = 2;

export const SEAT_STEPS: Readonly<Record<SeatPiece, ShopStep>> = {
  table: {
    name: '레이스 탁자',
    description: '창가의 낡은 탁자를 바꿔요',
    explanation:
      '지금 건 포크만 놓아도 덜컹거리잖아. 돈이 벌리는 건 아니지만… 거긴 다온이 자리니까!',
    cost: 200,
  },
  chairs: {
    name: '하트 의자 두 개',
    description: '창가에 마주 앉을 수 있어요',
    explanation: '등받이가 하트야! 케이크는 둘이 마주 앉아서 먹어야 더 맛있거든.',
    cost: 350,
  },
  curtain: {
    name: '레이스 커튼',
    description: '창가가 공주님 방 같아져요',
    explanation: '창이 너무 휑하지? 분홍 커튼에 레이스까지 달면 진짜 성에 온 것 같을 거야.',
    cost: 600,
  },
  lamp: {
    name: '왕관 등',
    description: '창가에 작은 왕관을 걸어요',
    explanation: '작은 왕관이 달린 등이래! 이것만 걸면 창가 자리는 완성이야.',
    cost: 900,
  },
};
