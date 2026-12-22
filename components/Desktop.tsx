'use client';

import { useEffect, useState } from 'react';

export type FolderItem = { id: string; number: string; title: string; description: string; kind: 'portfolio' | 'resume'; href: string };

// 들어오면: 커서가 독의 Finder로 이동(1) → 눌림(2) → 프로젝트 창이 열림(3)
export default function Desktop({ name, folders }: { name: string; folders: FolderItem[] }) {
  const [stage, setStage] = useState(0);
  const [open, setOpen] = useState(false);
  const [clock, setClock] = useState('');

  useEffect(() => {
    // 시계는 브라우저 시간이라 화면에 붙은 뒤에 채운다(서버와 값이 달라지지 않게)
    setClock(new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date()));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setStage(3); setOpen(true); return; }
    const timers = [
      setTimeout(() => setStage(1), 400),
      setTimeout(() => setStage(2), 1400),
      setTimeout(() => { setStage(3); setOpen(true); }, 1650),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <main
      className="fixed inset-0 overflow-hidden text-ink"
      style={{ background: 'radial-gradient(60% 80% at 15% 15%, #0b14e8 0, transparent 62%), radial-gradient(55% 75% at 88% 85%, #eda0c8 0, transparent 60%), #17151c' }}
    >
      <h1 className="sr-only">{name} 프로젝트 허브</h1>

      {/* 메뉴 막대 */}
      <div className="flex h-8 items-center gap-5 bg-white/20 px-4 text-[13px] font-medium text-white backdrop-blur-xl">
        <span className="font-bold">{name}</span>
        <span className="font-bold">Finder</span>
        <span className="max-md:hidden">파일</span><span className="max-md:hidden">편집</span><span className="max-md:hidden">보기</span><span className="max-md:hidden">이동</span>
        <span className="ml-auto tabular-nums">{clock}</span>
      </div>

      {/* Finder 창: 프로젝트함 */}
      <section
        aria-label="프로젝트"
        className={`absolute inset-x-0 top-[9vh] mx-auto flex h-[68vh] w-[min(1040px,92vw)] origin-bottom overflow-hidden rounded-2xl bg-white shadow-[0_40px_90px_rgba(0,0,0,0.45)] transition-all duration-500 ease-[cubic-bezier(0.2,0.9,0.2,1)] motion-reduce:transition-none ${open ? '' : 'pointer-events-none invisible translate-y-[40vh] scale-[0.2] opacity-0'}`}
      >
        <aside className="w-52 shrink-0 bg-[#f1f0ee] p-3 text-[14px] max-md:hidden">
          <div className="flex gap-2 p-2">
            <button type="button" aria-label="창 닫기" onClick={() => setOpen(false)} className="size-3 rounded-full bg-[#ff5f57] focus-visible:outline-blue" />
            <span className="size-3 rounded-full bg-[#febc2e]" /><span className="size-3 rounded-full bg-[#28c840]" />
          </div>
          <p className="mt-4 px-2 text-[12px] font-semibold text-black/40">즐겨찾기</p>
          <p className="mt-1 rounded-lg bg-black/[0.07] px-2 py-1.5 font-medium text-blue">프로젝트</p>
          <a href="/resume" className="block rounded-lg px-2 py-1.5 hover:bg-black/[0.04] focus-visible:outline-blue">자기소개서</a>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-black/10 px-5">
            <button type="button" aria-label="창 닫기" onClick={() => setOpen(false)} className="size-3 rounded-full bg-[#ff5f57] focus-visible:outline-blue md:hidden" />
            <span className="text-black/30">‹ ›</span>
            <h2 className="text-[16px] font-bold">프로젝트</h2>
            <span className="ml-auto text-[13px] text-black/40">{folders.length}개 항목</span>
          </header>
          <ul className="grid flex-1 grid-cols-[repeat(auto-fill,minmax(150px,1fr))] content-start gap-x-4 gap-y-8 overflow-y-auto p-6 max-md:grid-cols-2 max-md:p-4">
            {folders.map((f) => {
              const inner = (
                <>
                  {f.kind === 'resume' ? <FileIcon /> : <FolderIcon />}
                  <span className="mt-2 rounded px-1.5 text-[14px] font-medium leading-snug group-hover:bg-blue group-hover:text-white">{f.title}</span>
                  <span className="mt-1 text-[12px] leading-snug text-black/45">{f.href ? f.description : '준비 중'}</span>
                </>
              );
              return (
                <li key={f.id}>
                  {f.href ? (
                    <a href={f.href} className="group flex flex-col items-center rounded-xl p-2 text-center focus-visible:outline-blue">{inner}</a>
                  ) : (
                    <div className="flex flex-col items-center p-2 text-center opacity-45">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 독 */}
      <nav aria-label="독" className="absolute inset-x-0 bottom-3 mx-auto flex w-fit items-end gap-3 rounded-[22px] border border-white/25 bg-white/20 p-2.5 backdrop-blur-xl">
        <button
          type="button"
          aria-label="Finder: 프로젝트 열기"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className={`relative transition-transform duration-150 hover:-translate-y-1 focus-visible:outline-white ${stage === 2 ? 'scale-[0.82]' : ''}`}
        >
          <FinderIcon />
          <i className={`absolute -bottom-2 left-1/2 size-1 -translate-x-1/2 rounded-full bg-white ${open ? '' : 'opacity-0'}`} />
          {/* 자동으로 누르는 커서 */}
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className={`pointer-events-none absolute left-1/2 top-1/2 size-7 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${stage === 0 ? '-translate-y-[45vh] translate-x-[22vw] opacity-0' : stage === 3 ? 'opacity-0' : ''}`}
          >
            <path d="M5 3l14 8.5-6.2 1.4 3.6 6.6-2.6 1.4-3.6-6.7L5 19z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </button>
        <a href="/resume" aria-label="자기소개서" className="transition-transform duration-150 hover:-translate-y-1 focus-visible:outline-white">
          <span className="flex size-14 items-center justify-center rounded-[14px] bg-white"><FileIcon small /></span>
        </a>
      </nav>
    </main>
  );
}

function FinderIcon() {
  return (
    <svg viewBox="0 0 56 56" className="size-14" aria-hidden>
      <defs>
        <linearGradient id="fi-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2aa5fb" /><stop offset="1" stopColor="#1668dc" /></linearGradient>
        <linearGradient id="fi-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7fbff" /><stop offset="1" stopColor="#d9e7f5" /></linearGradient>
        <clipPath id="fi-c"><rect width="56" height="56" rx="13" /></clipPath>
      </defs>
      <g clipPath="url(#fi-c)">
        <rect width="56" height="56" fill="url(#fi-l)" />
        {/* 오른쪽 밝은 면: 가운데 경계가 옆얼굴 윤곽(이마 → 코 → 턱) */}
        <path d="M31 0C30 11 24 21 22 31h6.5c0 9 1 18 3 25H56V0z" fill="url(#fi-r)" />
        <path d="M31 0C30 11 24 21 22 31h6.5c0 9 1 18 3 25" fill="none" stroke="#12324f" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M16 16v6.5M40 16v6.5" stroke="#12324f" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M10 37q18 13 36 0" fill="none" stroke="#12324f" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg viewBox="0 0 120 96" className="w-[104px] drop-shadow-[0_3px_3px_rgba(0,0,0,0.15)]" aria-hidden>
      <path d="M6 14a8 8 0 0 1 8-8h26l10 10h56a8 8 0 0 1 8 8v58a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z" fill="#55a8e2" />
      <rect x="12" y="21" width="96" height="12" rx="3" fill="#fff" />
      <rect x="6" y="28" width="108" height="62" rx="8" fill="#7fc3f1" />
      <rect x="6" y="28" width="108" height="3" rx="1.5" fill="#a9d8f7" />
    </svg>
  );
}

function FileIcon({ small }: { small?: boolean }) {
  return (
    <svg viewBox="0 0 120 96" className={small ? 'w-10' : 'w-[104px] drop-shadow-[0_3px_3px_rgba(0,0,0,0.15)]'} aria-hidden>
      <path d="M32 4h38l20 20v62a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill="#fff" stroke="#d9d9d9" strokeWidth="1.5" />
      <path d="M70 4v14a6 6 0 0 0 6 6h14" fill="#eee" stroke="#d9d9d9" strokeWidth="1.5" />
      <path d="M38 42h40M38 54h40M38 66h26" stroke="#0b14e8" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
