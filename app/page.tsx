import FolderRing from '@/components/FolderRing';
import Header from '@/components/Header';
import site from '@/content/site.json';
import folders from '@/data/folders.json';
import type { FolderItem } from '@/components/Folder';

export default function Home() {
  return (
    <main className="overflow-x-hidden">
      <Header />
      {/* 히어로: 2줄 대형 제목(윗줄 크림, 아랫줄 강조색) → 조작 버튼 → 3D 링 */}
      <section className="flex flex-col items-center pt-8">
        <h1 className="text-center text-[clamp(2.25rem,6.7vw,7rem)] font-black leading-[0.98] tracking-[-0.045em]">
          {site.hero[0]}<br /><span className="text-pink">{site.hero[1]}</span>
        </h1>
        <FolderRing folders={folders as FolderItem[]} />
      </section>
    </main>
  );
}
