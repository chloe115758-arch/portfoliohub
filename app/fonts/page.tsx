import { Archivo, Krona_One, Syne, Unbounded } from 'next/font/google';

// 글꼴 후보 비교용 임시 페이지. 정해지면 지운다
const unbounded = Unbounded({ subsets: ['latin'], weight: ['700'] });
const syne = Syne({ subsets: ['latin'], weight: ['700', '800'] });
const krona = Krona_One({ subsets: ['latin'], weight: ['400'] });
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'] });

const C = [
  { name: 'A · Unbounded 700', cls: unbounded.className, style: {} },
  { name: 'B · Syne 800', cls: syne.className, style: { fontWeight: 800 } },
  { name: 'C · Krona One', cls: krona.className, style: {} },
  { name: 'D · Archivo 800 (폭 125%)', cls: archivo.className, style: { fontStretch: '125%', fontWeight: 800 } },
];

export default function Fonts() {
  return (
    <main className="grid grid-cols-2 gap-x-10 gap-y-8 px-[5.6vw] py-8">
      {C.map((c) => (
        <section key={c.name} className="border-t border-line pt-4">
          <p className="text-[0.875rem] text-mute">{c.name}</p>
          <p className={`${c.cls} mt-2 text-[3.5rem] leading-[1.1] tracking-[-0.02em]`} style={c.style}>Projects</p>
          <p className={`${c.cls} text-[3.5rem] leading-[1.1] tracking-[-0.02em]`} style={c.style}>Skills &amp; Tools</p>
          <p className={`${c.cls} mt-3 text-[1.5rem]`} style={c.style}>UX/UI Designer ✦ Research ✦ Design</p>
          <p className={`${c.cls} mt-3 text-[2.25rem]`} style={c.style}>hello@example.com</p>
        </section>
      ))}
    </main>
  );
}
