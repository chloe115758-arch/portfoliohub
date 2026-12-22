'use client';

import { useState, type CSSProperties } from 'react';

export type FolderItem = { id: string; number: string; title: string; description: string; kind: 'portfolio' | 'resume'; href: string };

// 조각마다 다른 비율·크기로 흩어 놓는다(참고: 인쇄물을 책상에 펼친 배치). 값은 화면 대비 %·vw
// 모바일(768px 미만)에서는 이 배치를 쓰지 않고 2열로 쌓는다
const SPOTS = [
  // 아래 20%는 비워 둔다: 올렸을 때 뜨는 큰 제목 자리
  { '--l': '10%', '--t': '33%', '--w': '32vw', aspectRatio: '16 / 9' },
  { '--l': '55%', '--t': '16%', '--w': '16vw', aspectRatio: '2 / 3' },
  { '--l': '76%', '--t': '40%', '--w': '14vw', aspectRatio: '3 / 4' },
  { '--l': '34%', '--t': '49%', '--w': '20vw', aspectRatio: '5 / 4' },
] as unknown as CSSProperties[]; // CSS 변수 키는 CSSProperties 타입에 없다

export default function Collage({ folders }: { folders: FolderItem[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const current = active === null ? null : folders[active];

  // 판 전체가 포인터 반대쪽으로 천천히 밀린다. 움직임 줄이기 설정이면 멈춘다
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || innerWidth < 768 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setPan({ x: (0.5 - e.clientX / innerWidth) * 0.16 * innerWidth, y: (0.5 - e.clientY / innerHeight) * 0.12 * innerHeight });
  };

  return (
    <div className="absolute inset-0 overflow-y-auto md:overflow-hidden" onPointerMove={onMove}>
      <ul
        className="grid grid-cols-2 items-start gap-3 px-5 pb-10 pt-24 md:absolute md:inset-0 md:block md:p-0 md:transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0)` }}
      >
        {folders.map((f, i) => {
          const on = active === i;
          const body = (
            <>
              <span className="absolute left-[0.6em] top-[0.35em] text-[clamp(2rem,4.4vw,4.5rem)] font-black leading-none tracking-[-0.04em] tabular-nums">{f.number}</span>
              {/* 터치 화면에는 올리기가 없으니 제목을 조각 안에 작게 둔다 */}
              <span className="absolute inset-x-[0.9rem] bottom-[0.8rem] text-[0.8125rem] font-bold leading-[1.3] md:hidden">{f.title}</span>
            </>
          );
          const cls = `relative block bg-blue md:absolute md:left-[var(--l)] md:top-[var(--t)] md:w-[var(--w)] text-cream transition-transform duration-300 ease-out motion-reduce:transition-none ${on ? 'z-20 scale-[1.12]' : 'z-10'} ${i === 0 ? 'max-md:col-span-2' : ''}`;
          const events = { onPointerEnter: () => setActive(i), onPointerLeave: () => setActive(null), onFocus: () => setActive(i), onBlur: () => setActive(null) };
          return (
            <li key={f.id} className="contents">
              {f.href ? (
                <a href={f.href} aria-label={`${f.number} ${f.title} — ${f.description}`} className={`${cls} focus-visible:outline-blue`} style={SPOTS[i % SPOTS.length]} {...events}>{body}</a>
              ) : (
                // 주소가 아직 없는 조각: 링크가 아니라 흐린 면으로 둔다
                <div aria-label={`${f.number} ${f.title} (준비 중)`} className={`${cls} opacity-35`} style={SPOTS[i % SPOTS.length]} {...events}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      {/* 올린 조각의 제목만 화면 아래에 크게. 평소엔 아무 글자도 없다 */}
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-2 z-30 px-5 text-center text-blue transition-opacity duration-200 max-md:hidden ${current ? 'opacity-100' : 'opacity-0'}`}>
        {current && (
          <>
            <p className="mb-3 text-[0.9375rem] font-medium">{current.href ? current.description : '준비 중'}</p>
            {/* 제목 길이에 맞춰 한 줄에 들어가게 줄인다 */}
            <p className="whitespace-nowrap font-black leading-[0.95] tracking-[-0.05em]" style={{ fontSize: `min(12vw, ${92 / current.title.length}vw)` }}>{current.title}</p>
          </>
        )}
      </div>
    </div>
  );
}
