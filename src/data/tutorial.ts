/**
 * 새미가 손가락으로 짚으며 알려 주는 단계.
 * wait는 시트가 구워지기를 기다릴 때, select-wrong과 discard는 주문과 다른 케이크를 만들었을 때,
 * praise는 첫 손님에게 내준 뒤다
 */
export type TutorialStepId =
  'bake' | 'wait' | 'take' | 'cream' | 'select' | 'serve' | 'select-wrong' | 'discard' | 'praise';

/** {sheet}와 {cream}은 손님이 주문한 재료 이름으로 바뀐다. 새미 말풍선에 들어가게 세 줄을 넘기지 않는다 */
export type TutorialLines = Readonly<Record<TutorialStepId, string>>;

const FIRST_DAY: TutorialLines = {
  bake: '손님은 {sheet} 시트에 {cream}을 골랐어. 먼저 {sheet} 시트를 눌러서 굽자!',
  wait: '구워질 때까지 조금만 기다려.',
  take: '다 구워졌다! 오븐을 눌러서 접시로 옮겨.',
  cream: '이제 {cream}을 눌러서 바를 차례야.',
  select: '이 접시를 눌러서 골라 봐.',
  serve: '완성! 손님을 눌러서 내주자.',
  'select-wrong': '앗, 주문이랑 달라. 그 접시를 눌러서 골라 봐.',
  discard: '주문이랑 다른 케이크는 쓰레기통을 눌러서 버려. 다시 만들면 돼!',
  praise: '잘했어! 하트가 많이 남았을 때 내줄수록 팁을 더 줘.',
};

/** 날짜별 튜토리얼. 여기 없는 날은 새미가 짚어 주지 않는다 */
export const TUTORIALS: Readonly<Partial<Record<number, TutorialLines>>> = {
  1: FIRST_DAY,
  2: {
    ...FIRST_DAY,
    bake: '시트가 두 가지니까 주문을 잘 봐. 이 손님은 {sheet} 시트야!',
    praise: '좋아! 다음 손님이 오기 전에 시트를 미리 구워 두면 더 빨라.',
  },
};
