import { BORI, ENTER_DISTANCE } from '../../data/alley/street';
import { isRoomy } from './elbowRoom';
import type { Walker } from './walker';

// 친해진 보리가 민구를 따라다니는 법. takenXs는 보리 말고 누가 서 있는 자리들이다

/** 보리가 민구를 따라가서 앉을 자리. 바로 뒤에 누가 있으면 그 너머나 민구 앞에 앉는다 */
export function boriRestX(
  { x, heading, isWalking }: Pick<Walker, 'x' | 'heading' | 'isWalking'>,
  takenXs: readonly number[],
): number {
  const { followDistance, farDistance } = BORI;
  const behindX = x - heading * followDistance;
  if (isWalking) return behindX;
  const otherXs = [-farDistance, followDistance, farDistance].map((away) => x + heading * away);
  return [behindX, ...otherXs].find((restX) => isRoomy(restX, takenXs)) ?? behindX;
}

export function followMingu(bori: Walker, mingu: Walker, takenXs: readonly number[]): void {
  // 민구가 제자리에서 돌아설 때마다 우왕좌왕하지 않게, 멀어졌거나 누구와 겹쳐 앉았을 때만 움직인다
  const distance = Math.abs(bori.x - mingu.x);
  const isSqueezed = distance < BORI.followDistance || !isRoomy(bori.x, takenXs);
  if (distance > BORI.leashLength || (isSqueezed && !mingu.isWalking)) {
    bori.walkTo(boriRestX(mingu, takenXs));
  }
  if (!bori.isWalking) bori.face(mingu.x);
}

/** 싸우는 민구를 도우러 간다. 멀리 있으면 달려오다 싸움이 끝나 버리니, 민구 등 뒤 화면 바로 밖에서부터 달린다 */
export function rushToHelp(bori: Walker, mingu: Walker, rescueX: number): void {
  const behindX = mingu.x - mingu.heading * ENTER_DISTANCE;
  if (Math.abs(bori.x - mingu.x) > ENTER_DISTANCE) bori.moveTo(behindX);
  bori.walkTo(rescueX);
}
