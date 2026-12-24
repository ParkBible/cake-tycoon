import type { PrepId } from './prep';
import {
  ask,
  mingu,
  narrate,
  option,
  play,
  saemi,
  say,
  type AlleyEvent,
  type AlleyLine,
  type AlleyStep,
} from './script';

// 문 열기 전 우리 가게 안에서 오가는 말. 새미는 조리대 너머에서 민구를 기다린다.
// 엔딩의 반전 때문에 새미는 말을 돌리기는 해도 거짓말은 하지 않는다 (PLAN2.md 4장)

/** 손질해서 받은 별은 이야기가 아니라 놀이가 정한다. 맺는 말은 별이 몇 개든 어울리게 적는다 */
const prepStory = (
  id: PrepId,
  opening: readonly AlleyStep[],
  after: readonly AlleyLine[],
): AlleyEvent => ({
  opening: [...opening, play(id)],
  outcomes: [{ label: null, steps: [say(...after)], gain: null, gift: null }],
});

export const PREP_STORIES: Readonly<Record<PrepId, AlleyEvent>> = {
  whisk: prepStory(
    'whisk',
    [
      say(
        narrate('새미가 어느새 먼저 들어와 조리대 너머에서 소매를 걷고 있다.'),
        saemi('왔다! 문 열기 전에 생크림부터 저어 놓자. 잘 저은 크림은 값을 더 받아도 돼.'),
        mingu('젓는 건 자신 있다.'),
        narrate('민구가 거품기를 쥐었다. 거품기가 이쑤시개처럼 보였다.'),
        saemi('…살살이야, 살살! 연습할 때 크림이 천장까지 튀었잖아.', 'worried'),
      ),
      ask(
        option(
          '"천장은 닦았다."',
          mingu('천장은 닦았다.'),
          saemi('내가 닦았거든?! 너는 사다리만 잡아 줬고!', 'laugh'),
        ),
        option(
          '"힘 조절은 연습했다."',
          mingu('힘 조절은 연습했다. 달걀로.'),
          saemi('그래서 아침마다 달걀말이였구나….', 'laugh'),
        ),
      ),
      say(saemi('지금은 물 같으니까 천천히! 되직해지면 조금씩 더 빠르게 저어야 해.')),
    ],
    [
      narrate('거품기를 들어 올리자 크림 끝이 뾰족하게 섰다.'),
      saemi('와, 뿔 섰다! 이거 봐, 그릇을 뒤집어도 안 떨어져!', 'laugh'),
      mingu('…뒤집지 마라.'),
      saemi('음~! 딱 한 입만 더 먹어 볼게.', 'laugh'),
      mingu('손님 거다.'),
      narrate('새미의 코끝에 크림이 묻었다. 민구는 말해 주지 않기로 했다.'),
    ],
  ),
  zest: prepStory(
    'zest',
    [
      say(
        saemi('오늘은 이거! 덕배 아저씨가 레몬을 덤으로 주셨어. 껍질을 갈아서 시트에 넣자.'),
        mingu('껍질을 왜 먹나.'),
        saemi('향이 다 껍질에 있거든. 자, 맡아 봐!'),
        narrate('상큼한 냄새가 확 퍼졌다. 민구의 손이 잠깐 멈췄다.'),
        mingu('…오늘은 레몬을 자주 만나네.'),
      ),
      ask(
        option(
          '"그날 왜 레몬이었나."',
          mingu('새미야. 병실에 사 온 케이크, 왜 하필 레몬이었나.'),
          saemi('어? 어…. 레몬 식겠다! 얼른 갈자!', 'worried'),
          mingu('레몬은 원래 차다.'),
        ),
        option(
          '레몬을 한 번 더 맡아 본다',
          narrate('민구는 눈을 감고 한 번 더 맡았다. 하얀 병실이 떠올랐다.'),
          saemi('…나도 그 냄새만 맡으면 그날 생각나.'),
        ),
      ),
      say(
        saemi('노란 데만 갈아야 해. 하얀 속은 엄청 쓰거든. 빛깔이 옅어지면 얼른 돌려!'),
        mingu('레몬이랑은 처음 싸워 본다.'),
      ),
    ],
    [
      narrate('반죽에 노란 가루가 별처럼 콕콕 박혔다.'),
      saemi('벌써 향이 나! 오늘 바닐라 케이크는 냄새만으로도 팔리겠다.', 'laugh'),
      mingu('…이걸로 그 맛이 나나.'),
      saemi('그 맛?'),
      mingu('아니다. 굽자.'),
    ],
  ),
  slice: prepStory(
    'slice',
    [
      say(
        narrate('조리대 위에 새빨간 딸기가 한 바구니 놓여 있다.'),
        saemi('오늘부터 토핑도 나가잖아. 딸기를 예쁘게 썰어 놓자!'),
        mingu('칼은 주먹보다 조심해서 쓴다.'),
        saemi('오, 멋있는데? …근데 그 손으로 딸기가 잡혀?', 'laugh'),
        narrate('민구가 두 손가락으로 딸기를 집었다. 딸기가 보이지 않게 됐다.'),
      ),
      ask(
        option(
          '"터뜨리진 않는다."',
          mingu('터뜨리진 않는다.'),
          saemi('그 말이 더 무서워!', 'worried'),
        ),
        option(
          '딸기를 살살 달랜다',
          mingu('…가만있어라. 금방 끝난다.'),
          saemi('딸기가 떨고 있잖아. 치과 의사 선생님 같아!', 'laugh'),
        ),
      ),
      say(saemi('꼭지에서 뾰족한 끝 쪽으로 한 번에 쓱! 망설이면 삐뚤어져.')),
    ],
    [
      saemi('이거 봐! 딸기를 반으로 썰면 하트가 된다?', 'laugh'),
      mingu('…심장이네.'),
      saemi('하트라니까!', 'laugh'),
      narrate('민구는 제일 예쁜 한 조각을 작은 접시에 따로 담았다.'),
      saemi('그건 누구 거야?'),
      mingu('…창가 자리에 놔둘 거다.'),
      saemi('…응. 제일 잘 보이는 데 두자.'),
    ],
  ),
};

/** 손질을 마친 뒤에 말을 걸면 하는 말. 1일차부터 차례로 */
export const KITCHEN_TALK: readonly (readonly AlleyLine[])[] = [
  [
    saemi('가게 좀 봐. 진짜 공주님 성 같지?', 'laugh'),
    mingu('…내가 제일 안 어울린다.'),
    saemi('무슨 소리야. 성에는 원래 용이 사는 거야.', 'laugh'),
    mingu('…용.'),
  ],
  [
    saemi('어제 어떤 손님이, 네가 인사할 때 심장이 멎는 줄 알았대.'),
    mingu('…그 정도인가.'),
    saemi('그러고는 두 조각을 더 포장해 갔어. 심장은 괜찮은가 봐!', 'laugh'),
  ],
  [
    saemi('아까 그 학생, 네 팬이라며? 방에 포스터도 있다던데!', 'laugh'),
    mingu('…뗄 때도 됐다.'),
    saemi('떼면 나 줘. 가게에 붙이자!', 'laugh'),
    mingu('손님 다 도망간다.'),
  ],
];
