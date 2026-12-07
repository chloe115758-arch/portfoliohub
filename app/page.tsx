import FolderRing from '@/components/FolderRing';
import folders from '@/data/folders.json';
import type { FolderItem } from '@/components/Folder';

// 레퍼런스 영상의 구성: 위에 크고 굵은 두 줄 제목, 바로 아래 작은 조작 버튼, 그 아래 화면 폭을 넓게 쓰는 링
export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col overflow-hidden">
      {/* TODO(확인): 이름과 제목 문구는 임시다 */}
      <header className="flex items-center justify-between px-6 py-5 text-[0.8125rem] font-semibold tracking-[0.04em] text-sub sm:px-10">
        <p className="text-paper">PORTFOLIO</p>
        <p>UX UI DESIGN</p>
      </header>
      <h1 className="mt-2 text-center text-[clamp(2.5rem,7.4vw,7.5rem)] font-black uppercase leading-[0.9] tracking-[-0.04em]">
        Open a folder<br /><span className="text-accent">See the work</span>
      </h1>
      <FolderRing folders={folders as FolderItem[]} />
    </main>
  );
}
