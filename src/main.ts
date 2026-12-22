import galmuri11Url from 'galmuri/dist/Galmuri11.woff2?url';
import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from './config';
import { computeZoom } from './display/zoom';
import { GameScene } from './scenes/GameScene';
import { ResultScene } from './scenes/ResultScene';
import { TitleScene } from './scenes/TitleScene';

// Phaser는 글자를 캔버스에 한 번 그려 두고 쓰기 때문에, 폰트를 다 받은 뒤에 게임을 시작해야 한다
const font = new FontFace(FONT_FAMILY, `url(${galmuri11Url})`);
document.fonts.add(await font.load());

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
  scene: [TitleScene, GameScene, ResultScene],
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
