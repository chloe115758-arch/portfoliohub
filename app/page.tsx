import FolderRing from '@/components/FolderRing';
import folders from '@/data/folders.json';
import type { FolderItem } from '@/components/Folder';

// 색 시안 비교용: /?color=a (회색 폴더) · /?color=b (정면 폴더만 초록). 정해지면 이 분기는 지운다
export default async function Home({ searchParams }: { searchParams: Promise<{ color?: string }> }) {
  const { color } = await searchParams;
  return (
    <main className="flex min-h-dvh flex-col overflow-hidden">
      {/* TODO(확인): 이름·한 줄 소개 문구 */}
      <header className="flex items-center justify-between px-6 py-6 text-[0.875rem] font-bold tracking-[0.04em] text-sub sm:px-12">
        <p className="text-ink">PORTFOLIO</p>
        <p>UX UI DESIGN</p>
      </header>
      <FolderRing folders={folders as FolderItem[]} variant={color === 'a' ? 'a' : 'b'} />
    </main>
  );
}
