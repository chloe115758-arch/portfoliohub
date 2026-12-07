export type FolderItem = { id: string; number: string; title: string; description: string; kind: 'portfolio' | 'resume'; href: string };

// macOS Finder 폴더 느낌으로 새로 그린 폴더 (Apple 아이콘을 가져오지 않았다).
// 뒤판: 왼쪽 위에 탭이 달린 판. 앞판: 조금 낮고 더 밝은 판. 둘의 명도 차이와 그림자로 두께를 낸다.
const BACK = 'M0 26a14 14 0 0 1 14-14h78c8 0 12 3 17 9l6 7c3 4 7 6 12 6h159a14 14 0 0 1 14 14v188a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14Z';
const FRONT = 'M0 66a14 14 0 0 1 14-14h272a14 14 0 0 1 14 14v170a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14Z';
const LABEL = { portfolio: 'Portfolio', resume: 'Resume' };

export default function Folder({ folder }: { folder: FolderItem }) {
  const gid = `g-${folder.id}`;
  return (
    <span className="relative block aspect-[300/250] w-full [transform-style:preserve-3d]">
      {/* 앞면: 종이색 폴더에 번호·제목·한 줄 설명 */}
      <span className="absolute inset-0 text-ink [backface-visibility:hidden]">
        {/* 그림자는 면 안쪽에 둔다. 바깥 요소에 filter를 걸면 3D(앞뒤 면 구분)가 깨진다 */}
        <svg viewBox="0 0 300 250" className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_28px_36px_rgba(0,0,0,0.45)]" aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6F3EE" /><stop offset="1" stopColor="#E2DED6" /></linearGradient>
          </defs>
          <path d={BACK} fill="#BEB9AF" />
          <path d={FRONT} fill={`url(#${gid})`} />
          <path d="M14 53h272" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
        </svg>
        <span className="absolute inset-x-[8%] bottom-[9%] top-[28%] flex flex-col justify-between text-left">
          <span className="flex items-center justify-between text-[clamp(0.75rem,1.05vw,1rem)] font-bold uppercase tracking-[0.04em]">
            <span>{LABEL[folder.kind]}</span>
            <span className="tabular-nums text-deep">{folder.number}</span>
          </span>
          <span>
            <span className="block text-[clamp(1.125rem,2.1vw,2rem)] font-extrabold leading-[1.2] tracking-[-0.03em]">{folder.title}</span>
            <span className="mt-2 block text-[clamp(0.8125rem,1.05vw,1.0625rem)] leading-[1.5] text-ink/70">{folder.description}</span>
          </span>
        </span>
      </span>
      {/* 뒷면: 링 뒤쪽에 있을 때 보인다. 강조색 뒤판(탭 포함)에 라벨 스티커 */}
      <span className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]" aria-hidden>
        <svg viewBox="0 0 300 250" className="absolute inset-0 h-full w-full -scale-x-100">
          <path d={BACK} className="fill-accent" />
          <path d="M0 150h300v86a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14Z" className="fill-deep" opacity="0.35" />
        </svg>
        <span className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 -rotate-6 rounded-[0.5rem] bg-paper px-[1.1em] py-[0.5em] text-[clamp(0.9375rem,1.7vw,1.625rem)] font-extrabold tracking-[-0.02em] text-ink shadow-[0_6px_14px_rgba(0,0,0,0.25)]">{LABEL[folder.kind]}</span>
      </span>
    </span>
  );
}
