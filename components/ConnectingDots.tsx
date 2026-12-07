'use client';

import { motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useRef, useState } from 'react';
import about from '@/content/about.json';

// "Connecting the Dots": 하나의 고정(sticky) 캔버스에서 점·선·글이 스크롤 진행도 p(0~1)에 따라 4단계로 변한다.
// 좌표는 600×600 기준 고정값이고 그래프 칸의 크기에 비례해 늘어난다(1칸 = 100/600 cqw).
type Exp = (typeof about.experiences)[number];
// STEP 01: 흩어진 자리. 나중에 그려질 선이 서로 엇갈리지 않도록 '사람 이해' 쪽 경험은 왼쪽, '문제 해결' 쪽은 오른쪽에 둔다
const S = [[120, 130], [60, 410], [480, 90], [300, 180], [480, 400], [545, 250]];
const F = [[60, 190], [150, 90], [350, 50], [270, 150], [490, 120], [540, 230]]; // STEP 04: 정돈된 별자리
const CENTER: Record<string, [number, number]> = { [about.centers[0]]: [190, 270], [about.centers[1]]: [410, 270] };
const FINAL: [number, number] = [300, 440];
// 장식 점 18개: 내용 없이 배경에만 쓴다
const DECO = [[40, 60], [250, 40], [560, 50], [330, 170], [30, 300], [570, 250], [250, 220], [470, 230], [90, 380], [280, 370], [560, 360], [410, 500], [40, 540], [240, 560], [560, 560], [120, 250], [500, 30], [350, 580]];
const T2 = 0.2, GAP = 0.05; // STEP 02: 경험 점이 하나씩 켜지는 시작점과 간격
const MOVE = [0.78, 0.93]; // STEP 04: 점이 별자리 자리로 옮겨 가는 구간
// 허브의 색 변수를 쓴다: 활성 점·완성된 선은 크림, 비활성은 흐린 크림, 최종 점만 강조색(분홍)
const INK = 'var(--cream)', GREY = 'rgba(252, 247, 239, 0.32)', GREEN = 'var(--pink)';
const u = (v: number) => v / 6; // 좌표 → cqw

function usePos(p: MotionValue<number>, i: number) {
  return [useTransform(p, MOVE, [S[i][0], F[i][0]]), useTransform(p, MOVE, [S[i][1], F[i][1]])] as const;
}

// 경험 점 → 중심점 선. 회색 선이 진행도에 맞춰 그려지고, 다 그려지면 검정 선이 겹쳐 나타난다
function ExpLine({ p, i, to, k }: { p: MotionValue<number>; i: number; to: [number, number]; k: number }) {
  const [x, y] = usePos(p, i);
  const a = 0.5 + k * 0.025;
  const len = useTransform(p, [a, a + 0.06], [0, 1]);
  const done = useTransform(p, [a + 0.06, a + 0.09], [0, 1]);
  return (
    <g>
      <motion.line x1={x} y1={y} x2={to[0]} y2={to[1]} stroke={GREY} strokeWidth={1.25} style={{ pathLength: len }} />
      <motion.line x1={x} y1={y} x2={to[0]} y2={to[1]} stroke={INK} strokeWidth={1.25} style={{ opacity: done }} />
    </g>
  );
}
function CenterLine({ p, from }: { p: MotionValue<number>; from: [number, number] }) {
  const len = useTransform(p, [0.69, 0.75], [0, 1]);
  const done = useTransform(p, [0.75, 0.78], [0, 1]);
  return (
    <g>
      <motion.line x1={from[0]} y1={from[1]} x2={FINAL[0]} y2={FINAL[1]} stroke={GREY} strokeWidth={1.25} style={{ pathLength: len }} />
      <motion.line x1={from[0]} y1={from[1]} x2={FINAL[0]} y2={FINAL[1]} stroke={INK} strokeWidth={1.25} style={{ opacity: done }} />
    </g>
  );
}

// 경험 점은 button이다. 올리거나 누르거나 포커스하면 상세 패널이 열린다
function ExpDot({ p, e, i, float, open, setOpen }: { p: MotionValue<number>; e: Exp; i: number; float: boolean; open: boolean; setOpen: (id: string | null, at?: { x: number; y: number }) => void }) {
  // 키보드 포커스나 탭으로 열 때는 마우스가 없으므로 점 바로 옆에 설명을 띄운다
  const beside = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return { x: r.right, y: r.top + r.height / 2 }; };
  const [x, y] = usePos(p, i);
  const cx = useTransform(x, u), cy = useTransform(y, u);
  const transform = useMotionTemplate`translate(${cx}cqw, ${cy}cqw)`;
  const t = T2 + i * GAP;
  const scale = useTransform(p, [t, t + 0.03], [1, 1.7]);
  const on = useTransform(p, [t, t + 0.03], [0, 1]);
  const label = useTransform(p, [t, t + 0.03], [0.55, 1]);
  // 흩어져 있을 때 중심점보다 아래에 있는 점은 선이 위로 올라가므로 이름표를 아래에 둔다. 별자리로 모이면 위로 바뀐다
  const low = S[i][1] > 270;
  const moved = useTransform(p, MOVE, [0, 1]);
  const above = useTransform([label, moved], ([l, m]: number[]) => (low ? l * m : l));
  const below = useTransform([label, moved], ([l, m]: number[]) => l * (1 - m));
  const name = <><span className="mr-[0.4em] tabular-nums opacity-60">{String(i + 1).padStart(2, '0')}</span>{e.name}</>;
  const LABEL = 'pointer-events-none absolute left-0 -translate-x-1/2 whitespace-nowrap text-[clamp(0.625rem,1.9cqw,0.875rem)] font-semibold';
  return (
    <motion.div style={{ transform }} className="absolute left-0 top-0">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${e.name} — ${e.strength}`}
        onClick={(ev) => setOpen(open ? null : e.id, beside(ev.currentTarget))}
        onMouseEnter={(ev) => setOpen(e.id, { x: ev.clientX, y: ev.clientY })} onMouseMove={(ev) => setOpen(e.id, { x: ev.clientX, y: ev.clientY })} onMouseLeave={() => setOpen(null)}
        onFocus={(ev) => setOpen(e.id, beside(ev.currentTarget))} onBlur={() => setOpen(null)}
        className="absolute -left-[22px] -top-[22px] grid h-11 w-11 place-items-center rounded-full"
      >
        {/* 올리거나 선택하면 점이 커진다 */}
        <span className={`block transition-transform duration-200 ease-out ${open ? 'scale-[1.9]' : ''}`}>
        <span className={float ? 'ctd-float' : ''} style={{ animationDelay: `${i * -1.3}s` }}>
          <motion.span style={{ scale }} className="relative block h-3 w-3 rounded-full" >
            <span className="absolute inset-0 rounded-full" style={{ background: GREY }} />
            <motion.span style={{ opacity: on, background: INK }} className="absolute inset-0 rounded-full" />
          </motion.span>
        </span>
        </span>
      </button>
      <motion.span style={{ opacity: above }} className={`${LABEL} bottom-[14px]`}>{name}</motion.span>
      {low && <motion.span aria-hidden style={{ opacity: below }} className={`${LABEL} top-[14px]`}>{name}</motion.span>}
    </motion.div>
  );
}

// side: 이름표를 점의 어느 쪽에 둘지. 선과 겹치지 않는 쪽을 고른다
function Node({ at, label, opacity, color, size, side }: { at: [number, number]; label: string; opacity: MotionValue<number>; color: string; size: number; side: 'left' | 'right' | 'below' }) {
  return (
    <motion.div style={{ opacity, transform: `translate(${u(at[0])}cqw, ${u(at[1])}cqw)` }} className="pointer-events-none absolute left-0 top-0">
      <span className="absolute block rounded-full" style={{ width: size, height: size, left: -size / 2, top: -size / 2, background: color }} />
      <span
        className={`absolute whitespace-nowrap text-[clamp(0.75rem,2.4cqw,1.0625rem)] font-bold ${side === 'below' ? 'left-0 -translate-x-1/2' : '-translate-y-1/2'}`}
        style={side === 'below' ? { top: size / 2 + 8 } : side === 'left' ? { right: size / 2 + 8, top: 0 } : { left: size / 2 + 8, top: 0 }}
      >{label}</span>
    </motion.div>
  );
}

// 글 영역의 한 덩어리. 정해진 구간에서만 보인다
function Block({ p, range, children }: { p: MotionValue<number>; range: number[]; children: React.ReactNode }) {
  const opacity = useTransform(p, range, range.length === 2 ? [0, 1] : range.length === 3 ? [1, 1, 0] : [0, 1, 1, 0]);
  return <motion.div style={{ opacity }} className="absolute inset-0 flex flex-col justify-center">{children}</motion.div>;
}

const COPY = 'text-[clamp(1.5rem,3.1vw,3rem)] font-bold leading-[1.3] tracking-[-0.03em]';
const SUB = 'mt-6 max-w-[30rem] break-keep text-[clamp(0.9375rem,1.25vw,1.1875rem)] leading-[1.7] text-mute';

export default function ConnectingDots() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const done = useMotionValue(1);
  const p = reduced ? done : scrollYProgress; // 동작 줄이기: 스크롤 모션 없이 STEP 04 완성 형태
  const [step, setStep] = useState(1);
  const [open, setOpenId] = useState<string | null>(null);
  const [at, setAt] = useState({ x: 0, y: 0 }); // 설명 패널을 띄울 화면 좌표(마우스 위치)
  const setOpen = (id: string | null, pos?: { x: number; y: number }) => { setOpenId(id); if (pos) setAt(pos); };
  useMotionValueEvent(scrollYProgress, 'change', (v) => setStep(v < T2 ? 1 : v < 0.5 ? 2 : v < 0.76 ? 3 : 4));
  const deco = useTransform(p, [0, 0.5, 0.8], [1, 0.5, 0.12]);
  const centers = useTransform(p, [0.5, 0.55], [0, 1]);
  const final = useTransform(p, [0.67, 0.73], [0, 1]);
  const { steps, experiences } = about;
  const active = experiences.find((e) => e.id === open);
  const lines = experiences.flatMap((e, i) => e.links.map((l) => ({ i, to: CENTER[l] })));

  return (
    <section ref={ref} aria-label="About Me — Connecting the Dots" className={reduced ? '' : 'h-[400vh]'}>
      <style>{`@keyframes ctd-float{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-3px)}}.ctd-float{display:block;animation:ctd-float 7s ease-in-out infinite}@media (prefers-reduced-motion: reduce){.ctd-float{animation:none}}`}</style>
      {/* JavaScript가 꺼져 있으면 캔버스 대신 모든 문구를 글로 보여준다 */}
      <noscript>
        <style>{`.ctd-canvas{display:none}`}</style>
        <div className="mx-auto max-w-[44rem] px-6 py-16 leading-[1.8]">
          <p className="text-[1.5rem] font-bold">{steps[3].copy!.join(' ')}</p>
          <p className="mt-4">{steps[3].sub!.join(' ')}</p>
          <ul className="mt-8 space-y-4">{experiences.map((e) => <li key={e.id}><b>{e.name} — {e.strength}</b><br />{e.detail} ({e.links.join(', ')})</li>)}</ul>
          <p className="mt-8">{steps[2].copy!.join(' ')} {steps[2].sub!.join(' ')}</p>
        </div>
      </noscript>

      <div className={`ctd-canvas grid grid-rows-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-[5.6vw] py-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-1 md:gap-12 ${reduced ? 'min-h-dvh' : 'sticky top-0 h-dvh'}`}>
        {/* 글 영역: 그래프와 겹치지 않게 따로 둔다 (데스크톱 왼쪽, 모바일 위) */}
        <div className="relative">
          <Block p={p} range={[0, 0.15, T2]}><p className={COPY}>{steps[0].copy!.map((l) => <span key={l} className="block">{l}</span>)}</p></Block>
          {experiences.map((e, i) => {
            const t = T2 + i * GAP;
            return (
              <Block key={e.id} p={p} range={[t, t + 0.02, t + GAP, i === experiences.length - 1 ? 0.5 : t + GAP + 0.02]}>
                <p className="text-[0.875rem] font-semibold tabular-nums text-mute">{String(i + 1).padStart(2, '0')} / {String(experiences.length).padStart(2, '0')}</p>
                <p className={`${COPY} mt-3`}>{e.name} — <span className="block">{e.strength}</span></p>
                <p className={SUB}>{e.summary}</p>
              </Block>
            );
          })}
          <Block p={p} range={[0.5, 0.54, 0.73, 0.77]}>
            <p className={COPY}>{steps[2].copy!.map((l) => <span key={l} className="block">{l}</span>)}</p>
            <p className={SUB}>{steps[2].sub!.map((l) => <span key={l} className="block">{l}</span>)}</p>
          </Block>
          <Block p={p} range={[0.8, 0.86]}>
            <p className={COPY}>{steps[3].copy!.map((l) => <span key={l} className="block">{l}</span>)}</p>
            <p className={SUB}>{steps[3].sub![0]}</p>
          </Block>
        </div>

        {/* 그래프 영역 */}
        {/* 칸 안에 들어가는 가장 큰 정사각형으로 그린다 */}
        <div className="relative flex items-center justify-center [container-type:size]">
          <div className="relative h-[min(100cqw,100cqh,46rem)] w-[min(100cqw,100cqh,46rem)] [container-type:size]">
            <motion.div style={{ opacity: deco }} className="absolute inset-0" aria-hidden>
              {DECO.map(([x, y], i) => (
                <span key={i} className="absolute left-0 top-0" style={{ transform: `translate(${u(x)}cqw, ${u(y)}cqw)` }}>
                  <span className="ctd-float -ml-[2.5px] -mt-[2.5px] h-[5px] w-[5px] rounded-full" style={{ background: GREY, animationDelay: `${i * -0.9}s` }} />
                </span>
              ))}
            </motion.div>
            <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              {lines.map((l, k) => <ExpLine key={k} p={p} i={l.i} to={l.to} k={k} />)}
              {about.centers.map((c) => <CenterLine key={c} p={p} from={CENTER[c]} />)}
            </svg>
            {about.centers.map((c, i) => <Node key={c} at={CENTER[c]} label={c} opacity={centers} color={INK} size={16} side={i ? 'right' : 'left'} />)}
            <Node at={FINAL} label={about.final} opacity={final} color={GREEN} size={28} side="below" />
            {experiences.map((e, i) => <ExpDot key={e.id} p={p} e={e} i={i} float={!reduced} open={open === e.id} setOpen={setOpen} />)}
          </div>
        </div>

        {/* 설명 패널: 마우스 바로 옆에 뜨고 따라 움직인다. 화면 오른쪽 끝에서는 마우스 왼쪽에 띄운다 */}
        {active && (
          <div
            role="status"
            className="pointer-events-none fixed left-0 top-0 z-20 w-[min(20rem,calc(100vw-2rem))] border border-cream/50 bg-bg p-4 text-[0.875rem] leading-[1.6]"
            style={{ transform: `translate(${typeof window !== 'undefined' && at.x + 16 + 336 > window.innerWidth ? Math.max(16, at.x - 16 - 320) : at.x + 16}px, ${at.y + 16}px)` }}
          >
            <p className="font-bold">{active.name} — {active.strength}</p>
            <p className="mt-2 break-keep text-mute">{active.detail}</p>
          </div>
        )}
        {!reduced && (
          <ol aria-label="단계" className="absolute bottom-6 right-[5.6vw] flex gap-3 text-[0.75rem] font-semibold tabular-nums">
            {steps.map((s, i) => <li key={s.name} aria-current={step === i + 1 ? 'step' : undefined} className={step === i + 1 ? '' : 'opacity-30'}>{String(i + 1).padStart(2, '0')}{step === i + 1 && <span className="ml-2 uppercase tracking-[0.06em]">{s.name}</span>}</li>)}
          </ol>
        )}
      </div>

      {/* 동작 줄이기: 경험 5개를 목록으로도 보여준다 */}
      {reduced && (
        <ul className="grid gap-6 px-[5.6vw] pb-16 md:grid-cols-2">
          {experiences.map((e) => <li key={e.id}><p className="font-bold">{e.name} — {e.strength}</p><p className="mt-1 leading-[1.7] text-mute">{e.detail}</p></li>)}
        </ul>
      )}
    </section>
  );
}
