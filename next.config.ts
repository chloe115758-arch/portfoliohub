import type { NextConfig } from 'next';

// 첫 화면(명찰)과 퍼즐 자기소개는 public/ 의 정적 HTML이다. 작업 모음은 /work
const config: NextConfig = {
  rewrites: async () => ({ beforeFiles: [{ source: '/', destination: '/index.html' }], afterFiles: [], fallback: [] }),
  redirects: async () => [{ source: '/resume', destination: '/resume.html', permanent: false }],
};

export default config;
