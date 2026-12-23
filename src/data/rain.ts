/** 창밖에 내리는 비의 그림 순서(art/sprites/stage/rain.ts). 마지막 다음에 처음으로 돌아가도 끊기지 않는다 */
export const RAIN_FRAMES = [1, 2, 3, 4, 5, 6] as const;
export type RainFrame = (typeof RAIN_FRAMES)[number];
