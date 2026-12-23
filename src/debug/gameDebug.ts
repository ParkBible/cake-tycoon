import type Phaser from 'phaser';
import { GAME_HEIGHT } from '../config';
import { HUD_MARGIN_X } from '../scenes/game/layout';
import { TextButton } from '../ui/TextButton';

/** 화면 왼쪽 아래 디버그 버튼 줄. 다시 시작 버튼과 같은 높이에 둔다 */
const BUTTON = { width: 36, height: 20, gap: 4, bottomMargin: 8 } as const;

interface DebugButton {
  readonly label: string;
  /** 키보드로도 누를 수 있게 붙이는 키 */
  readonly key: string;
  /** 배속 버튼이면 그 배속, 마감 버튼이면 null */
  readonly speed: number | null;
}

const BUTTONS: readonly DebugButton[] = [
  { label: '×1', key: 'ONE', speed: 1 },
  { label: '×2', key: 'TWO', speed: 2 },
  { label: '×4', key: 'FOUR', speed: 4 },
  { label: '마감', key: 'E', speed: null },
];

export interface GameDebugHandlers {
  setSpeed(speed: number): void;
  /** 손님과 오븐은 그대로 두고 마감 시각으로 건너뛴다 */
  skipToClosing(): void;
}

/**
 * 하루 장사 화면의 개발용 버튼. 밸런스를 볼 때 하루를 끝까지 기다리지 않으려고 쓴다.
 * 휴대폰에서도 누를 수 있게 화면 버튼으로 두고, 키보드 1·2·4·E로도 누를 수 있다.
 */
export function attachGameDebug(scene: Phaser.Scene, handlers: GameDebugHandlers): void {
  const top = GAME_HEIGHT - BUTTON.bottomMargin - BUTTON.height;
  let currentSpeed = 1;

  const views = BUTTONS.map((button, index) => {
    const press = () => {
      if (button.speed === null) {
        handlers.skipToClosing();
        return;
      }
      currentSpeed = button.speed;
      handlers.setSpeed(button.speed);
      showCurrentSpeed();
    };
    scene.input.keyboard?.on(`keydown-${button.key}`, press);
    const left = HUD_MARGIN_X + index * (BUTTON.width + BUTTON.gap);
    return scene.add.existing(
      new TextButton(scene, {
        rect: { left, top, width: BUTTON.width, height: BUTTON.height },
        label: button.label,
        onPress: press,
      }),
    );
  });

  // 지금 배속인 버튼만 진하게 그려서 몇 배속인지 보이게 한다
  const showCurrentSpeed = () => {
    BUTTONS.forEach(({ speed }, index) => {
      views[index]?.setDimmed(speed !== null && speed !== currentSpeed);
    });
  };
  showCurrentSpeed();
}
