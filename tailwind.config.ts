import type { Config } from 'tailwindcss';

// 색은 여기 한 곳에서 바꾼다. 어두운 배경 + 밝은 종이색 폴더 + 강조색 하나.
// TODO(확인): 강조색(accent)은 임시다. 레퍼런스의 분홍·파랑은 쓰지 않았다
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { canvas: '#131316', ink: '#131316', paper: '#EFECE6', sub: '#9A9AA3', accent: '#FF5B2E', deep: '#C93F18' },
      fontFamily: { sans: ['"Pretendard Variable"', 'Pretendard', 'system-ui', 'sans-serif'] },
    },
  },
};

export default config;
