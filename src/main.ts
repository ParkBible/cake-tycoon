import galmuri11Url from 'galmuri/dist/Galmuri11.woff2?url';
import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from './config';
import { readStartScene } from './debug/urlOptions';
import { computeZoom } from './display/zoom';
import { GalleryScene } from './scenes/GalleryScene';
import { GameScene } from './scenes/GameScene';
import { JukeboxScene } from './scenes/JukeboxScene';
import { ResultScene } from './scenes/ResultScene';
import { TitleScene } from './scenes/TitleScene';

// Phaser는 글자를 캔버스에 한 번 그려 두고 쓰기 때문에, 폰트를 다 받은 뒤에 게임을 시작해야 한다
const font = new FontFace(FONT_FAMILY, `url(${galmuri11Url})`);
document.fonts.add(await font.load());

const SCENES: Record<string, new () => Phaser.Scene> = {
  Title: TitleScene,
  Game: GameScene,
  Result: ResultScene,
  Gallery: GalleryScene,
  Jukebox: JukeboxScene,
};

/** Phaser는 목록의 첫 장면부터 연다. 개발용 화면을 바로 열고 싶으면 그 장면을 맨 앞으로 옮긴다 */
function orderScenes(startKey: string | null): (new () => Phaser.Scene)[] {
  const keys = Object.keys(SCENES);
  const ordered =
    startKey && keys.includes(startKey)
      ? [startKey, ...keys.filter((key) => key !== startKey)]
      : keys;
  return ordered.flatMap((key) => SCENES[key] ?? []);
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#1c1220',
  pixelArt: true,
  roundPixels: true,
  scale: {
    // 배율은 Phaser에 맡기지 않고 fitToWindow에서 정수로 직접 정한다
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: orderScenes(readStartScene()),
});

function fitToWindow(): void {
  game.scale.setZoom(
    computeZoom({
      viewWidth: window.innerWidth,
      viewHeight: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
      gameWidth: GAME_WIDTH,
      gameHeight: GAME_HEIGHT,
    }),
  );
}

game.events.once(Phaser.Core.Events.READY, fitToWindow);
window.addEventListener('resize', fitToWindow);
