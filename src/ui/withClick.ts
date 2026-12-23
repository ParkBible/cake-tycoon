import { gameAudio } from '../audio/gameAudio';

/** 누르는 소리를 내고 onPress를 부르는 함수를 만든다. 버튼 그림 없이 누르기 영역만 쓰는 곳에 붙인다 */
export function withClick(onPress: () => void): () => void {
  return () => {
    gameAudio.playSfx('click');
    onPress();
  };
}
