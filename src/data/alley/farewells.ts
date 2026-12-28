import type { FriendId } from './neighbors';

// 만들어 둔 날을 다 지낸 화면에서, 가장 친해진 이웃이 내일을 두고 하는 말. 이야기를 끝까지 만들면 없앤다

interface Farewell {
  /** 그 이웃의 부탁을 지켰을 때. 그날 저녁에 나눈 말(favorEndings.ts)을 이어받는다 */
  readonly kept: string;
  readonly usual: string;
}

export const FAREWELLS: Readonly<Record<FriendId, Farewell>> = {
  deokbae: {
    kept: '우리 민구, 내일은 제일 빨간 사과를 빼 놓을게요!',
    usual: '사장님, 내일도 인사는 내가 먼저예요!',
  },
  'tea-grandpa': {
    kept: '자네 의자는 닦아 놨네. 내일 보세.',
    usual: '장기판은 안 치우고 두겠네. 내일 보세.',
  },
  sundeok: {
    kept: '일곱은 솜씨야. …열은 뭔지 알아?',
    usual: '…내일도 문 열어?',
  },
};
