export type FolderItem = { id: string; number: string; title: string; description: string; kind: 'portfolio' | 'resume'; href: string };
export type Variant = 'a' | 'b';

// macOS Finder 폴더 느낌으로 새로 그린 폴더 (Apple 아이콘을 가져오지 않았다).
// 뒤판: 왼쪽 위에 탭이 달린 판. 앞판: 조금 낮고 더 밝은 판. 둘의 명도 차이와 옅은 그림자로 두께를 낸다.
const BACK = 'M0 26a14 14 0 0 1 14-14h78c8 0 12 3 17 9l6 7c3 4 7 6 12 6h159a14 14 0 0 1 14 14v168a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14Z';
const FRONT = 'M0 66a14 14 0 0 1 14-14h272a14 14 0 0 1 14 14v150a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14Z';

const TONE = {
  grey: { back: '#B9BEC6', front: ['#F1F2F4', '#DCDFE4'], edge: '#ffffff' },
  green: { back: '#63B81A', front: ['#93E53C', '#78D21F'], edge: '#C6F39A' },
};
const LABEL = { portfolio: 'Portfolio', resume: 'Resume' };

export default function Folder({ folder, active, variant }: { folder: FolderItem; active: boolean; variant: Variant }) {
  // 시안 A: 모두 회색, 정면 폴더의 번호에만 초록. 시안 B: 정면 폴더 하나만 초록
  const tone = variant === 'b' && active ? TONE.green : TONE.grey;
  const gid = `g-${folder.id}`;
  return (
    <span className="relative block aspect-[300/230] w-full [transform-style:preserve-3d]">
      {/* 앞면 */}
      <span className="absolute inset-0 [backface-visibility:hidden]">
        <svg viewBox="0 0 300 230" className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_18px_22px_rgba(20,21,25,0.16)]" aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={tone.front[0]} style={{ transition: 'stop-color 0.4s' }} />
              <stop offset="1" stopColor={tone.front[1]} style={{ transition: 'stop-color 0.4s' }} />
            </linearGradient>
          </defs>
          <path d={BACK} fill={tone.back} style={{ transition: 'fill 0.4s' }} />
          <path d={FRONT} fill={`url(#${gid})`} />
          {/* 앞판 윗변의 밝은 선 */}
          <path d="M14 53h272" stroke={tone.edge} strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
        </svg>
        <span className="absolute inset-x-[8%] bottom-[9%] top-[30%] flex flex-col justify-between text-left">
          <span className={`self-start rounded-full px-[0.6em] py-[0.15em] text-[clamp(0.75rem,1.1vw,1rem)] font-bold tabular-nums ${variant === 'a' && active ? 'bg-accent' : 'bg-ink/10'}`}>{folder.number}</span>
          <span>
            <span className="block text-[clamp(1.0625rem,1.9vw,1.75rem)] font-bold leading-[1.3] tracking-[-0.02em]">{folder.title}</span>
            <span className="mt-1 block text-[clamp(0.8125rem,1.1vw,1.0625rem)] leading-[1.5] text-ink/70">{folder.description}</span>
          </span>
        </span>
      </span>
      {/* 뒷면: 링 뒤쪽에 있을 때 보인다. 탭이 달린 뒤판과 라벨 스티커 */}
      <span className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]" aria-hidden>
        <svg viewBox="0 0 300 230" className="absolute inset-0 h-full w-full -scale-x-100">
          <path d={BACK} fill="#AEB4BC" />
        </svg>
        <span className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 -rotate-6 rounded-[0.375rem] bg-white px-5 py-2 text-[clamp(0.875rem,1.3vw,1.25rem)] font-bold shadow-[0_2px_6px_rgba(20,21,25,0.15)]">{LABEL[folder.kind]}</span>
      </span>
    </span>
  );
}
