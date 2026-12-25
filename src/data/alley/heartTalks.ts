import type { FriendId } from './neighbors';
import { ask, deokbae, mingu, narrate, option, say, teaGrandpa, type AlleyStep } from './script';

// 친해진 이웃이 한 번만 들려주는 속 이야기

export interface HeartTalk {
  /** 하트가 하나라도 있으면 이날부터 듣는다 */
  readonly fromDay: number;
  readonly steps: readonly AlleyStep[];
}

/** 할머니의 속 이야기는 빵집의 비밀이 풀린 뒤에 넣는다 (PLAN2.md 5장) */
export const HEART_TALKS: Readonly<Partial<Record<FriendId, HeartTalk>>> = {
  // 4일차부터는 상구파가 덕배의 상자를 나른다. 그날 이야기를 만들 때, 그때까지 못 들은 사람에게 맞게 고친다
  deokbae: {
    fromDay: 2,
    steps: [
      say(
        deokbae('…사장님. 이건 아무한테도 말 안 한 건데요.'),
        deokbae('그 녀석들, 올 때마다 사과를 세 개씩 집어 가거든요.'),
        mingu('…받아 오겠습니다.'),
        deokbae('아니, 아니! 그게 아니고요! …실은 제가 맨 앞에 놔둬요. 딱 세 개.', 'stirred'),
      ),
      ask(
        option(
          '"왜 그러셨습니까."',
          deokbae('처음엔 무서워서요. 그런데 먹는 걸 보니까… 밥 굶은 얼굴이더라고요.'),
        ),
        option(
          '"왜 세 개입니까."',
          deokbae('셋이 하나씩요. 제일 덩치 큰 애가 꼭 제일 작은 걸 집어요.'),
          deokbae('그걸 보니까 화를 못 내겠더라고요.'),
        ),
      ),
      say(
        deokbae('돈은 아까워요. 사과는 안 아깝고. …이상하죠?'),
        mingu('…안 이상합니다.'),
        narrate('덕배가 앞줄의 사과를 소매로 닦아 다시 놓았다. 오늘은 네 개였다.'),
        mingu('…하나 많습니다.'),
        deokbae('그건 사장님 거예요!', 'stirred'),
      ),
    ],
  },
  'tea-grandpa': {
    fromDay: 2,
    steps: [
      say(
        teaGrandpa('이 장기판, 이상한 데 없나?'),
        mingu('…졸 하나가 병뚜껑입니다.'),
        teaGrandpa('말해 준 사람은 자네가 처음일세. 다들 못 본 척하던데.', 'stirred'),
        teaGrandpa(
          '졸을 하나 잃어버린 날, 지금은 멀리 이사 간 친구가 제 사이다 병뚜껑을 올려놓더구먼.',
        ),
      ),
      ask(
        option(
          '"이겼습니까."',
          teaGrandpa('그 병뚜껑이 내 왕을 잡았네. 어찌나 분하던지.', 'stirred'),
        ),
        option(
          '"새로 사 드리겠습니다."',
          teaGrandpa('앉게, 앉아. 졸이야 얼마든지 있지. 저건 하나뿐이고.', 'stirred'),
        ),
      ),
      say(
        mingu('…그래서 지금도 쓰십니까.'),
        teaGrandpa('쓰다마다. 제일 오래 살아남지. 잃어버릴까 봐 한 칸도 안 내보내거든.'),
        narrate('민구는 병뚜껑을 손끝으로 집어 반듯하게 돌려놓았다.'),
        teaGrandpa('…그래, 그 친구도 꼭 그렇게 놨어.', 'stirred'),
      ),
    ],
  },
};
