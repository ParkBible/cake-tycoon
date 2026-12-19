import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['dist/', 'coverage/'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['scripts/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    // 게임 규칙과 밸런스 수치는 화면을 몰라야 테스트·시뮬레이션이 된다 (CODING_STANDARDS.md)
    files: ['src/core/**/*.ts', 'src/data/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [{ name: 'phaser', message: 'core/와 data/에서는 Phaser를 쓰지 않는다.' }] },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: '시드를 넣는 랜덤(core/rng.ts)을 쓴다.' },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'setTimeout', message: '시간은 update(dt)로만 흐르게 한다.' },
        { name: 'setInterval', message: '시간은 update(dt)로만 흐르게 한다.' },
      ],
    },
  },
  prettier,
);
