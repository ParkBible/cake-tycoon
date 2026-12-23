import type Phaser from 'phaser';
import { TextButton } from '../ui/TextButton';
import { debugButtonArea } from './buttonPlacement';

const BUTTON = { width: 36, gap: 4 } as const;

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

export interface GameDebugOptions {
  /** 처음 배속. 화면을 돌려서 새로 만들어도 고른 배속이 남게 받는다 */
  readonly speed: number;
  setSpeed(speed: number): void;
  /** 손님과 오븐은 그대로 두고 마감 시각으로 건너뛴다 */
  skipToClosing(): void;
}

/**
 * 하루 장사 화면의 개발용 버튼. 밸런스를 볼 때 하루를 끝까지 기다리지 않으려고 쓴다.
 * 휴대폰에서도 누를 수 있게 화면 버튼으로 두고, 키보드 1·2·4·E로도 누를 수 있다.
 */
export function attachGameDebug(scene: Phaser.Scene, options: GameDebugOptions): void {
  const area = debugButtonArea(scene);
  let currentSpeed = options.speed;

  const views = BUTTONS.map((button, index) => {
    const press = () => {
      if (button.speed === null) {
        options.skipToClosing();
        return;
      }
      currentSpeed = button.speed;
      options.setSpeed(button.speed);
      showCurrentSpeed();
    };
    scene.input.keyboard?.on(`keydown-${button.key}`, press);
    const left = area.left + index * (BUTTON.width + BUTTON.gap);
    return scene.add.existing(
      new TextButton(scene, {
        rect: { ...area, left, width: BUTTON.width },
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
