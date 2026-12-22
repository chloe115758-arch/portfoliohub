import Desktop, { type FolderItem } from '@/components/Desktop';
import site from '@/content/site.json';
import folders from '@/data/folders.json';

// 맥북 바탕화면 컨셉: 들어오면 Finder가 눌리고 프로젝트 창이 열린다
export default function Home() {
  return <Desktop name={site.name} folders={folders as FolderItem[]} />;
}
