import type { CustomerLook } from '../customers';

// 골목에 나오는 사람과 동물과 물건의 그림 종류. art/도 이 목록을 보고 그림을 만든다

/** 골목에서 만나는 이웃. 말할 때 큰 그림이 나온다 */
export const NEIGHBOR_IDS = ['deokbae', 'tea-grandpa', 'sundeok', 'yuna'] as const;
export type NeighborId = (typeof NEIGHBOR_IDS)[number];

/** 골목에서 자릿세를 뜯고 다니는 양아치 셋. 차례로 두목, 덩치, 막내 */
export const GANG_IDS = ['sanggu', 'duchil', 'chan'] as const;
export type GangId = (typeof GANG_IDS)[number];

/** 웃는 얼굴로 골목을 사들이는 악당. 이웃도 양아치도 아니다 */
export const VILLAIN_ID = 'hangyeol';
/** 이야기 도중에 불쑥 나타났다가 떠나는 사람들 */
export const INTRUDER_IDS = [...GANG_IDS, VILLAIN_ID] as const;

/** 이야기에 나와서 말하는 골목 사람 모두 */
export const FOLK_IDS = [...NEIGHBOR_IDS, ...INTRUDER_IDS] as const;
export type FolkId = (typeof FOLK_IDS)[number];
/** 이름표에 적는 이름. 아직 통성명하지 않은 사람은 보이는 대로 부른다 */
export const FOLK_NAMES: Readonly<Record<FolkId, string>> = {
  deokbae: '덕배',
  'tea-grandpa': '할아버지',
  sundeok: '할머니',
  yuna: '학생',
  sanggu: '상구',
  duchil: '두칠',
  chan: '찬이',
  hangyeol: '한결',
};

/** 큰 그림에 있는 표정. stirred는 놀라거나 반가워서 마음이 움직인 얼굴이고, 사람마다 다르다. 한결은 이때만 눈을 뜬다 */
export const FOLK_MOODS = ['calm', 'stirred'] as const;
export type FolkMood = (typeof FOLK_MOODS)[number];

/** 메인 이야기를 들려주러 나와서 민구와 함께 걷는 사람 */
export const STORY_PERSON_IDS = ['saemi', 'sundeok', 'yuna'] as const;
export type StoryPersonId = (typeof STORY_PERSON_IDS)[number];
/** 이야기 도중에 나타나거나 자리를 옮기거나 떠나는 사람 */
export const STAGE_IDS = [...INTRUDER_IDS, ...STORY_PERSON_IDS] as const;
export type StageId = (typeof STAGE_IDS)[number];

export type AnimalId = 'bori' | 'kitten';

/** 이름 없이 지나가는 동네 사람. 가게에 오는 손님과 같은 얼굴이다 */
export const PASSERBY_LOOKS = ['bob', 'short', 'curly', 'bun'] as const satisfies CustomerLook[];
export type PasserbyLook = (typeof PASSERBY_LOOKS)[number];

export const ALLEY_PERSON_IDS = ['mingu', 'saemi', ...FOLK_IDS, ...PASSERBY_LOOKS] as const;
export type AlleyPersonId = (typeof ALLEY_PERSON_IDS)[number];

/** 모두 오른쪽을 본다. walk-1 → 2 → 3 → 2 차례로 보여 주면 걷는다 */
export const ALLEY_POSES = ['stand', 'walk-1', 'walk-2', 'walk-3'] as const;
export type AlleyPose = (typeof ALLEY_POSES)[number];
/** 양아치가 이마를 감싸고 달아나는 그림. 넘기는 차례는 걷는 그림과 같다 */
export const WALK_FRAMES = [1, 2, 3] as const;
export type WalkFrame = (typeof WALK_FRAMES)[number];

/** 싸울 때의 자세. 모두 오른쪽을 본다. high는 머리를 노리는 주먹, low는 다리를 거는 발 */
export const FOE_POSES = [
  'wind-high',
  'strike-high',
  'wind-low',
  'strike-low',
  'dizzy',
  'ouch',
] as const;
export type FoePose = (typeof FOE_POSES)[number];
/** 싸우는 민구. 피하고, 뛰어넘고, 딱밤을 놓는다 */
export const FIGHTER_POSES = ['guard', 'duck', 'jump', 'flick', 'hurt', 'down'] as const;
export type FighterPose = (typeof FIGHTER_POSES)[number];

/** wag는 앉아서 꼬리를 치켜든 모습. sit과 번갈아 보여 주면 꼬리를 흔든다 */
export const BORI_POSES = ['sit', 'wag', 'bark', 'walk-1', 'walk-2'] as const;
export type BoriPose = (typeof BORI_POSES)[number];

/**
 * 머리 위에 뜨는 표시. main은 메인 이야기, errand는 동네 일, locked는 아직 못 하는 일, favor는 장사할 때 지킬 부탁,
 * heart는 친해진 이웃의 속 이야기, rumor는 오늘의 소문, scared는 민구를 보고 놀란 사람
 */
export const ALLEY_MARKS = [
  'main',
  'errand',
  'locked',
  'favor',
  'heart',
  'rumor',
  'scared',
] as const;
export type AlleyMark = (typeof ALLEY_MARKS)[number];

/** 동네 일을 하면 고쳐지는 것 */
export const REPAIR_STATES = ['broken', 'fixed'] as const;
export type RepairState = (typeof REPAIR_STATES)[number];
