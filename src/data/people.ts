// 민구·새미·다온의 그림 종류. art/도 이 목록을 보고 그림을 만든다.

/** stir-1, stir-2를 번갈아 보여 주면 반죽을 젓는다 */
export const MINGU_POSES = ['stand', 'stir-1', 'stir-2', 'serve', 'sulk'] as const;
export type MinguPose = (typeof MINGU_POSES)[number];

export const SAEMI_POSES = ['stand', 'explain'] as const;
export type SaemiPose = (typeof SAEMI_POSES)[number];

// ── 대화창 얼굴. 옷은 장소가 정하고, 표정은 대사마다 고른다 ──

export const MINGU_OUTFITS = ['fighter', 'patient', 'apron'] as const;
export type MinguOutfit = (typeof MINGU_OUTFITS)[number];
export const MINGU_MOODS = ['calm', 'sad', 'surprised'] as const;
export type MinguMood = (typeof MINGU_MOODS)[number];

export const SAEMI_MOODS = ['calm', 'laugh', 'worried'] as const;
export type SaemiMood = (typeof SAEMI_MOODS)[number];

export const DAON_OUTFITS = ['patient', 'dress'] as const;
export type DaonOutfit = (typeof DAON_OUTFITS)[number];
export const DAON_MOODS = ['calm', 'laugh'] as const;
export type DaonMood = (typeof DAON_MOODS)[number];
