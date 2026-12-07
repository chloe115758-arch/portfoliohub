import site from '@/content/site.json';

// 영상의 헤더: 왼쪽 워드마크, 오른쪽에 메뉴와 강조 버튼. 좌우 여백은 화면 폭의 5.6%
export default function Header() {
  return (
    <header className="flex h-[5.5rem] items-center justify-between px-[5.6vw]">
      <a href="/" className="text-[1.5rem] font-black tracking-[-0.02em] text-pink">{site.name}</a>
      <nav aria-label="주 메뉴" className="flex items-center gap-7">
        <ul className="flex gap-7 text-[0.9375rem] max-md:hidden">
          {site.nav.map((n) => <li key={n.label}><a href={n.href} className="hover:text-pink">{n.label}</a></li>)}
        </ul>
        {/* TODO(확인): 이력서 PDF 파일 주소 */}
        <a href={site.cta.href} className="bg-pink px-[1.1rem] py-[0.9rem] text-[0.8125rem] font-bold uppercase text-ink">{site.cta.label}</a>
      </nav>
    </header>
  );
}
