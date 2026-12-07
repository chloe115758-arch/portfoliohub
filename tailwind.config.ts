import type { Config } from 'tailwindcss';

// 색은 올리브영 포트폴리오 표지와 같은 계열: 밝은 회색 배경, 검정 글씨, 강조색 초록 한 곳
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { canvas: '#E9EBEF', ink: '#131518', sub: '#666666', accent: '#82dc28' },
      fontFamily: { sans: ['"Pretendard Variable"', 'Pretendard', 'system-ui', 'sans-serif'] },
    },
  },
};

export default config;
