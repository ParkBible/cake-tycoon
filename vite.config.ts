import { defineConfig } from 'vitest/config';

export default defineConfig({
  // 상대 경로로 빌드해야 GitHub Pages(하위 경로)와 itch.io 양쪽에서 그대로 열린다
  base: './',
  build: {
    target: 'es2022',
    // Phaser 자체가 1MB 넘게 나와서 기본 경고(500kB)가 항상 뜬다
    chunkSizeWarningLimit: 2000,
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
