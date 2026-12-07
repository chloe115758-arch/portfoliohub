// 자기소개서 페이지. 내용은 다음 단계에서 content/resume.md를 읽어 채운다
export default function Resume() {
  return (
    <main className="grid min-h-dvh place-items-center px-[5.6vw] text-center">
      <div>
        <h1 className="text-[clamp(2rem,5vw,4rem)] font-black tracking-[-0.03em]">Resume</h1>
        <p className="mt-4 text-mute">준비 중입니다.</p>
        <a href="/" className="mt-8 inline-block border border-cream/40 px-5 py-3 text-[0.875rem] font-bold hover:border-cream">← 처음으로</a>
      </div>
    </main>
  );
}
