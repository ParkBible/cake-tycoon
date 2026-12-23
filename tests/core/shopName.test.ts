import { describe, expect, it } from 'vitest';
import { NEW_SAVE } from '../../src/core/save';
import {
  clipShopName,
  fillShopName,
  finishShopName,
  nameShop,
  signName,
  spokenName,
} from '../../src/core/shopName';

describe('clipShopName', () => {
  it('한글은 8자, 영문은 16자까지 들어간다', () => {
    expect(clipShopName('공주님의케이크집')).toBe('공주님의케이크집');
    expect(clipShopName('공주님의케이크집입니다')).toBe('공주님의케이크집');
    expect(clipShopName('Princess Bakery!')).toBe('Princess Bakery!');
    expect(clipShopName('Princess Bakery!!!')).toBe('Princess Bakery!');
  });

  it('한글과 영문을 섞으면 폭을 합쳐서 센다', () => {
    expect(clipShopName('민구 Cake 가게 2호점')).toBe('민구 Cake 가게 2');
  });

  it('낱말 사이를 띄우는 중일 수 있으니 끝의 빈칸은 남긴다', () => {
    expect(clipShopName('민구네 ')).toBe('민구네 ');
  });

  it('자음과 모음이 떨어진 한글은 합쳐서 센다', () => {
    expect(clipShopName('공주님의케이크집'.normalize('NFD'))).toBe('공주님의케이크집');
  });

  it('이모지와 보이지 않는 글자는 빼고 하트와 별은 남긴다', () => {
    expect(clipShopName('민구🍰네\u200b\u202e가게')).toBe('민구네가게');
    expect(clipShopName('♥민구네★')).toBe('♥민구네★');
  });
});

describe('finishShopName', () => {
  it('앞뒤 빈칸을 떼고 이어진 빈칸은 하나로 줄인다', () => {
    expect(finishShopName('  민구네   가게  ')).toBe('민구네 가게');
  });

  it('간판 폭에서 잘린 자리에 빈칸이 남지 않는다', () => {
    expect(finishShopName('공주님의 케이크 가게')).toBe('공주님의 케이크');
  });

  it.each([
    ['빈 글자', ''],
    ['빈칸만', '   '],
    ['이모지만', '🍰🍰'],
  ])('%s: 기본 이름을 쓴다', (_, text) => {
    expect(finishShopName(text)).toBe('Principessa');
  });
});

describe('nameShop', () => {
  it('이름만 바꾸고 나머지 기록은 그대로 둔다', () => {
    const save = { ...NEW_SAVE, coins: 120, unlockedDay: 3 };
    expect(nameShop(save, '민구네')).toEqual({ ...save, shopName: '민구네' });
  });

  it('이미 지은 이름도 새 이름으로 바꾼다', () => {
    const save = { ...NEW_SAVE, shopName: '민구네', coins: 120, unlockedDay: 3 };
    expect(nameShop(save, '새미네')).toEqual({ ...save, shopName: '새미네' });
  });

  it('비워 두고 지어도 지은 것으로 남아 다시 묻지 않는다', () => {
    expect(nameShop(NEW_SAVE, '  ').shopName).toBe('Principessa');
  });
});

describe('signName과 spokenName', () => {
  it('기본 이름은 간판에 영문, 대사에 한글로 나온다', () => {
    expect(signName('Principessa')).toBe('Principessa');
    expect(spokenName('Principessa')).toBe('프린치페사');
  });

  it('직접 지은 이름은 어디서나 그대로 나온다', () => {
    expect(signName('민구네')).toBe('민구네');
    expect(spokenName('민구네')).toBe('민구네');
  });

  it('아직 안 지었으면 기본 이름으로 보여 준다', () => {
    expect(signName(null)).toBe('Principessa');
    expect(spokenName(null)).toBe('프린치페사');
  });
});

describe('fillShopName', () => {
  it('이름 자리를 모두 채운다', () => {
    expect(fillShopName('{shop}? {shop}!', '민구네')).toBe('민구네? 민구네!');
  });

  it('이름에 $가 들어 있어도 그대로 나온다', () => {
    expect(fillShopName('{shop} 개업', '$& $1')).toBe('$& $1 개업');
  });
});
