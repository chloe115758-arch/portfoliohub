import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import ConnectingDots from '@/components/ConnectingDots';

export const metadata = { title: '자기소개서' };

// content/resume.md를 읽어 문서처럼 보여준다. 제목(#, ##), 목록(-), 문단만 지원한다
// shortcut: 굵게·링크·표 같은 문법은 없다. 필요해지면 마크다운 라이브러리로 바꾼다
function Markdown({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        if (b.startsWith('# ')) return <h1 key={i} className="text-[clamp(2rem,4vw,3rem)] font-black tracking-[-0.03em]">{b.slice(2)}</h1>;
        if (b.startsWith('## ')) return <h2 key={i} className="mt-12 text-[1.5rem] font-bold tracking-[-0.02em]">{b.slice(3)}</h2>;
        if (b.split('\n').every((l) => l.startsWith('- '))) return <ul key={i} className="mt-4 list-disc space-y-1 pl-5">{b.split('\n').map((l) => <li key={l}>{l.slice(2)}</li>)}</ul>;
        return <p key={i} className="mt-4">{b}</p>;
      })}
    </>
  );
}

export default function Resume() {
  const md = readFileSync(join(process.cwd(), 'content/resume.md'), 'utf8');
  return (
    // 이 페이지만 밝은 문서 톤이다 (밝은 회색 배경, 검정 글씨)
    <main className="bg-[#EEEFF1] text-[#131518] [&_:focus-visible]:outline-[#131518]">
      <ConnectingDots />
      <article className="mx-auto max-w-[46rem] break-keep px-6 py-24 text-[1.0625rem] leading-[1.85]">
        <Markdown text={md} />
        <div className="mt-16 flex flex-wrap gap-3 border-t border-[#131518]/15 pt-8 text-[0.875rem] font-bold">
          {/* TODO(확인): PDF 파일이 준비되면 href를 넣는다 */}
          <span aria-disabled="true" className="border border-[#131518]/30 px-5 py-3 text-[#131518]/50">PDF 다운로드 (준비 중)</span>
          <a href="/" className="border border-[#131518] px-5 py-3">← 처음으로</a>
        </div>
      </article>
    </main>
  );
}
