import type { Config } from 'tailwindcss';

// 색은 app/globals.css의 CSS 변수에서 온다. 거기 한 곳만 바꾸면 전체가 바뀐다
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { bg: 'var(--bg)', cream: 'var(--cream)', pink: 'var(--pink)', blue: 'var(--blue)', ink: 'var(--ink)', plum: 'var(--plum)', line: 'var(--line)', mute: 'var(--mute)' },
      fontFamily: {
        sans: ['"Pretendard Variable"', 'Pretendard', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', '"Pretendard Variable"', 'sans-serif'], // 영어 섹션 제목(넓은 그로테스크)
      },
    },
  },
};

export default config;
