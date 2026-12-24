import type { TeaDrinkerId } from './rooms';
import {
  ask,
  auntie,
  mingu,
  narrate,
  option,
  play,
  say,
  teaGrandpa,
  type AlleyEvent,
  type AlleyLine,
  type AlleyStep,
  youth,
} from './script';

// 찻집 안에서 오가는 말

/** 차 우리기는 능력치도 받는 것도 없다. 대신 그날부터 가게에서 냉차를 판다 */
const brewStory = (opening: readonly AlleyStep[], after: readonly AlleyLine[]): AlleyEvent => ({
  opening: [...opening, play('brew')],
  outcomes: [{ label: null, steps: [say(...after)], gain: null, gift: null }],
});

/** 차를 우리러 올 때마다 나오는 이야기. 첫 번째부터 차례로이고, 다 들으면 마지막 것을 되풀이한다 */
export const BREW_STORIES: readonly [AlleyEvent, ...AlleyEvent[]] = [
  brewStory(
    [
      say(
        narrate('할아버지가 어느새 따라 들어와 찻물을 올렸다.'),
        teaGrandpa('왔구먼. 케이크 가게 총각.'),
        mingu('…어떻게 아셨습니까.'),
        teaGrandpa('분홍 앞치마를 두르고 다니는데 모를 수가 있나.'),
        mingu('…….'),
        teaGrandpa('케이크만 팔면 손님 목이 메지. 차도 내게. 내가 가르쳐 줌세.', 'stirred'),
      ),
      ask(
        option('"얼마입니까?"', teaGrandpa('거참, 셈부터 하는 총각일세. 배우고 나서 정하지.')),
        option('"손이 거칩니다."', teaGrandpa('차는 손으로 우리는 게 아니라 눈으로 우리는 거야.')),
      ),
      say(
        teaGrandpa('마침 목마른 사람이 셋 있구먼. 저기 둘하고, 나.'),
        teaGrandpa('물빛을 잘 보게. 손님이 말한 빛깔이 되면 찻잎을 건지는 거야.'),
      ),
    ],
    [
      teaGrandpa('처음치고는 마실 만하구먼.', 'stirred'),
      mingu('숨 참고 했습니다.'),
      teaGrandpa('…숨은 쉬면서 하게.'),
      teaGrandpa('남은 차는 이 통에 담아 가게나. 식으면 식은 대로 맛있네.'),
      mingu('얼마 드리면 됩니까.'),
      teaGrandpa('케이크 한 조각. 제일 작은 걸로.'),
      auntie('할아버지, 이럴 땐 제일 큰 거죠!'),
    ],
  ),
  brewStory(
    [
      say(
        teaGrandpa('또 왔구먼. 통은 어쨌나?'),
        mingu('씻어 왔습니다.'),
        teaGrandpa('…통에 내 얼굴이 비치네그려. 얼마나 닦은 거야.', 'stirred'),
        narrate('할아버지가 찬장에서 제일 큰 그릇을 꺼내 민구 앞에 놓았다.'),
        mingu('이건… 제 겁니까?'),
        teaGrandpa('자네 손에는 보통 잔이 골무 같아서 말이야. 국그릇일세.'),
        mingu('…감사합니다.'),
        teaGrandpa('오늘은 물이 더 뜨거워서 빨리 우러나네. 눈 크게 뜨게.'),
      ),
    ],
    [
      teaGrandpa('음. 지난번보다 낫구먼.'),
      mingu('마실 만합니까.'),
      teaGrandpa('마실 만한 것과 맛있는 건 다르지. 맛있으면 한 모금 더 달라고 하게 돼.'),
      mingu('…그 말, 케이크에도 맞는 것 같습니다.'),
      teaGrandpa('허허. 수업료를 두 조각으로 올려야겠구먼.', 'stirred'),
    ],
  ),
  brewStory(
    [
      say(
        narrate('찬장 위에 낡은 사진이 있다. 장기판 앞에서 두 청년이 이마를 잡고 웃는다.'),
        mingu('…이건 누굽니까.'),
        teaGrandpa('왼쪽이 나고, 오른쪽이 친구. 둘이 사십 년을 딱밤 걸고 장기를 뒀지.'),
        mingu('누가 더 많이 이겼습니까.'),
        teaGrandpa('그 녀석이. 나는 이마가 남아나질 않았어.'),
      ),
      ask(
        option(
          '"지금은 안 두십니까?"',
          teaGrandpa('멀리 이사 갔다네. 그래서 문밖 의자 하나는 늘 비워 두지.'),
        ),
        option('"지면서 왜 뒀습니까?"', teaGrandpa('지는 게 싫은 것보다, 안 두는 게 더 싫었거든.')),
      ),
      say(
        mingu('…….'),
        teaGrandpa('자네도 그런 얼굴이구먼. 좋아하던 걸 못 하게 된 얼굴.'),
        mingu('…물 끓습니다.'),
        teaGrandpa('허허, 그래. 오늘은 다들 입맛이 바뀌었으니 잘 듣게.', 'stirred'),
      ),
    ],
    [
      teaGrandpa('…맛있구먼.', 'stirred'),
      mingu('마실 만한 게 아니고요?'),
      teaGrandpa('두 번 말하게 하지 말게.'),
      narrate('할아버지가 빈 잔을 슬쩍 내밀었다. 한 모금 더 달라는 뜻이었다.'),
    ],
  ),
];

/** 부탁이 없을 때 말을 걸면 하는 말. 1일차부터 차례로 */
export const TEAHOUSE_TALK: Readonly<Record<TeaDrinkerId, readonly (readonly AlleyLine[])[]>> = {
  'tea-grandpa': [
    [
      teaGrandpa('저 찻잔들, 하나도 짝이 안 맞지?'),
      mingu('…깨진 겁니까.'),
      teaGrandpa('하나씩 깨지고 남은 것들이야. 혼자 남은 잔이 제일 오래 가더구먼.'),
    ],
    [
      teaGrandpa('나도 처음엔 장사가 안돼서 밤마다 찻잔만 닦았지.'),
      mingu('닦으면 손님이 옵니까?'),
      teaGrandpa('안 오지. 그래도 찻잔은 깨끗해져.', 'stirred'),
    ],
    [
      teaGrandpa('상구 그 녀석, 꼬마 때 여기서 코코아를 외상으로 마셨어.'),
      mingu('…갚았습니까?'),
      teaGrandpa('안 받았지. 외상값이 남아 있어야 언젠가 또 올 게 아닌가.', 'stirred'),
    ],
  ],
  auntie: [
    [
      auntie('어머, 저 앞치마 좀 봐. 저 사람이 그 무섭다는 케이크 가게 사장이야?'),
      mingu('…들립니다.'),
      auntie('들으라고 한 거예요! 앞치마 어디서 샀어요? 나도 하나 사게.'),
    ],
    [
      auntie('어제 골목에서 딱! 하는 소리가 나길래 창문이 깨진 줄 알았다니까.'),
      mingu('…죄송합니다.'),
      auntie('아니, 또 해 달라고요. 속이 다 시원하던데!'),
    ],
    [
      auntie('골목 끝 빵집 말이에요. 문 닫은 지 오래됐는데 밤마다 2층에 불이 켜져요.'),
      mingu('…2층이요?'),
      auntie('커튼 뒤에 누가 서 있다니까! 어머, 나 지금 닭살 돋았어.'),
    ],
  ],
  youth: [
    [
      narrate('청년이 두 손으로 지갑을 내밀었다.'),
      youth('저, 저는 가진 게 이것뿐인데요….'),
      mingu('…넣어 두십시오.'),
      youth('네? 그럼 여긴 왜 오셨어요?'),
      mingu('차 마시러 왔습니다.'),
    ],
    [
      narrate('청년이 수첩을 얼른 덮었다. 언뜻 "안 때린다. 앞치마는 분홍."이라고 보였다.'),
      mingu('…제 얘기입니까?'),
      youth('무서운 건 적어 두면 덜 무섭거든요. 아니, 무섭다는 게 아니라…!'),
    ],
    [
      youth('오늘 면접이에요. 문 앞에만 서면 숨이 안 쉬어져요.'),
      mingu('들이쉬지 말고, 먼저 끝까지 내쉬십시오. 시합 전에 그렇게 했습니다.'),
      narrate('청년이 후우, 하고 길게 숨을 내쉬었다.'),
      youth('…어? 들어온다. 숨이 들어와요!'),
    ],
  ],
};
