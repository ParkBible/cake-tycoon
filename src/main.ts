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

/** 장면 이름 → 장면. 개발용 화면을 늘릴 때는 여기에만 더하면 ?scene=이름 으로 열 수 있다 */
const SCENES: Readonly<Record<string, new () => Phaser.Scene>> = {
  Title: TitleScene,
  Game: GameScene,
  Result: ResultScene,
  Gallery: GalleryScene,
  Jukebox: JukeboxScene,
};

/**
 * Phaser는 목록의 첫 장면부터 연다. 주소로 고른 장면이 있으면 맨 앞으로 옮긴다.
 * 주소에는 소문자로 쓰기 쉽게 대소문자를 가리지 않는다 (?scene=gallery → Gallery)
 */
function orderScenes(requested: string | null): (new () => Phaser.Scene)[] {
  const keys = Object.keys(SCENES);
  const start = keys.find((key) => key.toLowerCase() === requested?.toLowerCase());
  const ordered = start ? [start, ...keys.filter((key) => key !== start)] : keys;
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
