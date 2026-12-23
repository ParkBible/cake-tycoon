// 이야기에 나오는 세 사람의 그림으로 그려 둔 모습. art/도 이 목록을 보고 그림을 만든다.

/** stir-1, stir-2를 번갈아 보여 주면 반죽을 젓는다 */
export const MINGU_POSES = ['stand', 'stir-1', 'stir-2', 'serve', 'sulk'] as const;
export type MinguPose = (typeof MINGU_POSES)[number];

export const SAEMI_POSES = ['stand', 'explain'] as const;
export type SaemiPose = (typeof SAEMI_POSES)[number];
