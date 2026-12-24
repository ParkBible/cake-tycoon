import type { CustomerLook } from '../customers';

// 골목에 나오는 사람과 동물과 물건의 그림 종류. art/도 이 목록을 보고 그림을 만든다

/** 골목에서 만나는 이웃. 말할 때 큰 그림이 나온다 */
export const NEIGHBOR_IDS = ['deokbae', 'tea-grandpa', 'sundeok', 'yuna'] as const;
export type NeighborId = (typeof NEIGHBOR_IDS)[number];

export type AnimalId = 'bori' | 'kitten';

/** 이름 없이 지나가는 동네 사람. 가게에 오는 손님과 같은 얼굴이다 */
export const PASSERBY_LOOKS = ['bob', 'short', 'curly', 'bun'] as const satisfies CustomerLook[];
export type PasserbyLook = (typeof PASSERBY_LOOKS)[number];

export const ALLEY_PERSON_IDS = ['mingu', 'saemi', ...NEIGHBOR_IDS, ...PASSERBY_LOOKS] as const;
export type AlleyPersonId = (typeof ALLEY_PERSON_IDS)[number];

/** 모두 오른쪽을 본다. walk-1 → 2 → 3 → 2 차례로 보여 주면 걷는다 */
export const ALLEY_POSES = ['stand', 'walk-1', 'walk-2', 'walk-3'] as const;
export type AlleyPose = (typeof ALLEY_POSES)[number];

export const BORI_POSES = ['sit', 'bark', 'walk-1', 'walk-2'] as const;
export type BoriPose = (typeof BORI_POSES)[number];

/** 머리 위에 뜨는 표시. main은 메인 이야기, errand는 동네 일, locked는 아직 못 하는 일, scared는 민구를 보고 놀란 사람 */
export const ALLEY_MARKS = ['main', 'errand', 'locked', 'scared'] as const;
export type AlleyMark = (typeof ALLEY_MARKS)[number];

/** 동네 일을 하면 고쳐지는 것 */
export const REPAIR_STATES = ['broken', 'fixed'] as const;
export type RepairState = (typeof REPAIR_STATES)[number];
