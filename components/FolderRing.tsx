'use client';

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import Folder, { type FolderItem, type Variant } from './Folder';

const HOLD = 2500; // 정면에서 머무는 시간
const AUTO = 0.8; // 자동으로 넘어가는 시간(초)
const STEP = 0.6; // 버튼·키보드로 넘기는 시간(초)
const IDLE = 5000; // 직접 넘긴 뒤 자동 회전을 다시 시작하기까지
const TILT = [-2, 1.5, -1, 2, -1.5, 1]; // 폴더마다 다른 미세한 기울기(손으로 세워 둔 느낌)

// 폴더들이 보이지 않는 링 둘레에 서서 세로축으로 돈다. 간격은 폴더 수로 정해진다(360° ÷ 개수).
export default function FolderRing({ folders, variant }: { folders: FolderItem[]; variant: Variant }) {
  const n = folders.length;
  const step = 360 / n;
  const reduced = useReducedMotion();
  const rot = useMotionValue(0); // 링의 회전각(도). 폴더 i가 정면이면 -i × step
  const fade = useMotionValue(1);
  const transform = useTransform(rot, (r) => `translateZ(calc(var(--r) * -1)) rotateY(${r}deg)`);
  const [pos, setPos] = useState(0); // 정면 폴더의 누적 번호(음수·n 이상도 된다)
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false); // 마우스가 올라가 있거나 키보드 포커스가 있다
  const [manual, setManual] = useState(0); // 직접 넘길 때마다 바뀐다
  const lastManual = useRef(false);
  const drag = useRef<{ x: number; t: number; base: number; moved: boolean } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const front = ((pos % n) + n) % n;

  const goTo = useCallback((next: number, duration: number) => {
    setPos(next);
    if (reduced) {
      // 동작 줄이기: 돌리지 않고 페이드로 바꾼다
      animate(fade, 0, { duration: 0.15 }).then(() => { rot.set(-next * step); animate(fade, 1, { duration: 0.2 }); });
    } else {
      animate(rot, -next * step, { duration, ease: 'easeInOut' });
    }
  }, [fade, reduced, rot, step]);

  const move = (delta: number) => { lastManual.current = true; setManual((m) => m + 1); goTo(pos + delta, STEP); };

  // 자동 회전: 정면에서 머문 뒤 다음 폴더로. 직접 넘긴 뒤에는 5초 기다린다
  useEffect(() => {
    if (!playing || hold || reduced) return;
    const id = setTimeout(() => { lastManual.current = false; goTo(pos + 1, AUTO); }, lastManual.current ? IDLE : HOLD);
    return () => clearTimeout(id);
  }, [playing, hold, reduced, pos, manual, goTo]);

  // ← → 는 포커스가 어디 있든 듣는다 (한 화면짜리 페이지라 다른 용도가 없다)
  const moveRef = useRef(move);
  moveRef.current = move;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); moveRef.current(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); moveRef.current(-1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 드래그·스와이프: 끄는 동안 링이 따라 돌고, 손을 떼면 가장 가까운 폴더가 정면에 온다. 짧고 빠르게 밀면 한 칸
  const perPx = () => step / ((stage.current?.offsetWidth ?? 600) * 0.45);
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, t: performance.now(), base: rot.get(), moved: false }; };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6 && !d.moved) { d.moved = true; rot.stop(); stage.current?.setPointerCapture(e.pointerId); }
    if (d.moved && !reduced) rot.set(d.base + dx * perPx());
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    const dx = e.clientX - d.x;
    const flick = performance.now() - d.t < 280 && Math.abs(dx) > 30;
    const next = flick ? pos - Math.sign(dx) : Math.round(-(d.base + dx * perPx()) / step);
    lastManual.current = true;
    setManual((m) => m + 1);
    goTo(next, 0.45);
    // 끌고 난 직후의 클릭은 무시한다
    const swallow = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); };
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 50);
  };

  // 정면이 아닌 폴더를 누르면 가까운 방향으로 돌려 정면에 세운다
  const select = (i: number) => {
    if (i === front) return; // 열기는 다음 단계에서 넣는다
    let delta = i - front;
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    move(delta);
  };

  const BTN = 'grid h-11 w-11 place-items-center rounded-full border border-ink/20 text-[1rem] hover:border-ink';
  return (
    <section aria-roledescription="carousel" aria-label="포트폴리오 폴더" className="flex flex-1 flex-col items-center justify-center gap-10 pb-10">
      <div
        ref={stage}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
        onFocus={() => setHold(true)} onBlur={() => setHold(false)}
        className="relative flex h-[min(34rem,62vh)] w-full touch-pan-y select-none items-center justify-center [--w:min(27rem,64vw)] [--r:calc(var(--w)*0.9)] [perspective:1400px]"
      >
        {/* 카메라가 살짝 위에서 내려다봐서 뒤쪽 폴더가 정면 폴더 위로 조금 올라와 보인다 */}
        <motion.div style={{ opacity: fade }} className="[transform-style:preserve-3d] [transform:rotateX(-11deg)]">
          <motion.ul style={{ transform }} className="relative h-[calc(var(--w)*230/300)] w-[var(--w)] [transform-style:preserve-3d]">
            {folders.map((f, i) => (
              <li key={f.id} className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform: `rotateY(${i * step}deg) translateZ(var(--r)) rotateZ(${TILT[i % TILT.length]}deg)` }}>
                <button
                  type="button"
                  onClick={() => select(i)}
                  tabIndex={i === front ? 0 : -1}
                  aria-current={i === front ? 'true' : undefined}
                  aria-label={`${f.number} ${f.title}. ${f.description}`}
                  className="block w-full cursor-pointer rounded-[1rem] [transform-style:preserve-3d]"
                >
                  <Folder folder={f} active={i === front} variant={variant} />
                </button>
              </li>
            ))}
          </motion.ul>
        </motion.div>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" className={BTN} aria-label="이전 폴더" onClick={() => move(-1)}>←</button>
        <button type="button" className={BTN} aria-pressed={!playing} aria-label={playing ? '자동 회전 정지' : '자동 회전 재생'} onClick={() => setPlaying((p) => !p)}>
          {playing ? (
            <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden><path d="M3 1.5v9M9 1.5v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          ) : (
            <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden><path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor" /></svg>
          )}
        </button>
        <button type="button" className={BTN} aria-label="다음 폴더" onClick={() => move(1)}>→</button>
      </div>
      <p aria-live="polite" className="sr-only">{folders[front].number} {folders[front].title}</p>
    </section>
  );
}
