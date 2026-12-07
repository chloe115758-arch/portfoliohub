'use client';

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import Folder, { type FolderItem } from './Folder';

const HOLD = 2500; // 정면에서 머무는 시간
const AUTO = 0.8; // 자동으로 넘어가는 시간(초)
const STEP = 0.6; // 버튼·키보드로 넘기는 시간(초)
const IDLE = 5000; // 직접 넘긴 뒤 자동 회전을 다시 시작하기까지
// 폴더마다 다른 기울기(손으로 걸어 둔 느낌). [좌우 기울기, 앞뒤 숙임]
const TILT = [[-3, 2], [2.5, -1.5], [-1.5, -2], [3.5, 1], [-2.5, 1.5], [1.5, 2.5], [-3.5, 0.5], [2, -2.5]];

// 폴더들이 보이지 않는 링 둘레에 서서 세로축으로 돈다. 간격은 폴더 수로 정해진다(360° ÷ 개수).
export default function FolderRing({ folders }: { folders: FolderItem[] }) {
  const n = folders.length;
  // 링의 자리 수. 레퍼런스처럼 정면 폴더 양옆 뒤로 다른 폴더의 뒷면이 보이려면 자리가 5개(홀수)여야 한다.
  // 폴더가 5개보다 적으면 자리만 5개로 두고, 각 자리는 링 뒤쪽(정면의 정반대)을 지날 때 다음 차례의 폴더로 바뀐다.
  // 그래서 폴더가 몇 개든 01 → 02 → … 순서로 끊김 없이 돈다. 빈 폴더는 넣지 않는다
  const slots = Math.max(5, n);
  const step = 360 / slots;
  const radius = 1.4; // 링 반지름(폴더 폭의 배수)
  const reduced = useReducedMotion();
  const rot = useMotionValue(0); // 링의 회전각(도). 폴더 i가 정면이면 -i × step
  const fade = useMotionValue(1);
  const transform = useTransform(rot, (r) => `translateZ(calc(var(--r) * -1)) rotateY(${r}deg)`);
  const [pos, setPos] = useState(0); // 정면 폴더의 누적 번호(음수·n 이상도 된다)
  const [center, setCenter] = useState(0); // 지금 정면에 가장 가까운 누적 번호(돌아가는 동안 계속 바뀐다)
  useMotionValueEvent(rot, 'change', (r) => setCenter(Math.round(-r / step)));
  const mod = (a: number, b: number) => ((a % b) + b) % b;
  // 자리 s에 지금 서 있는 폴더의 누적 번호: s와 같은 자리이면서 정면에서 가장 가까운 번호
  const at = (slot: number) => { let d = mod(slot - center, slots); if (d > slots / 2) d -= slots; return center + d; };
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false); // 마우스가 올라가 있거나 키보드 포커스가 있다
  const [manual, setManual] = useState(0); // 직접 넘길 때마다 바뀐다
  const lastManual = useRef(false);
  const drag = useRef<{ x: number; t: number; base: number; moved: boolean } | null>(null);
  const stage = useRef<HTMLDivElement>(null);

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
  const select = (j: number) => {
    // 정면 폴더를 누르면 연결된 주소로 간다 (열기 모션은 다음 단계에서 넣는다). 주소가 비어 있으면 아무 일도 없다
    if (j === pos) { const href = folders[mod(j, n)].href; if (href) window.location.href = href; return; }
    move(j - pos);
  };

  const BTN = 'grid h-11 w-11 place-items-center border border-cream/40 text-[1rem] hover:border-cream';
  return (
    <section aria-roledescription="carousel" aria-label="포트폴리오 폴더" className="flex w-full flex-col items-center">
      <div
        ref={stage}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
        onFocus={() => setHold(true)} onBlur={() => setHold(false)}
        style={{ ['--k' as string]: radius }}
        className="relative order-2 flex h-[calc(var(--w)*1.12)] w-full touch-pan-y select-none items-center justify-center [--w:min(30vw,36rem)] [--r:calc(var(--w)*var(--k))] [perspective:1500px] max-sm:[--w:68vw]"
      >
        {/* 카메라가 살짝 위에서 내려다봐서 뒤쪽 폴더가 정면 폴더 위로 조금 올라와 보인다 */}
        <motion.div style={{ opacity: fade }} className="[transform-style:preserve-3d] [transform:rotateX(-5deg)]">
          <motion.ul style={{ transform }} className="relative h-[calc(var(--w)*250/300)] w-[var(--w)] [transform-style:preserve-3d]">
            {Array.from({ length: slots }, (_, i) => ({ j: at(i), f: folders[mod(at(i), n)] })).map(({ j, f }, i) => (
              <li key={i} className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform: `rotateY(${i * step}deg) translateZ(var(--r)) rotateZ(${TILT[i % TILT.length][0]}deg) rotateX(${TILT[i % TILT.length][1]}deg)` }}>
                <button
                  type="button"
                  onClick={() => select(j)}
                  tabIndex={j === pos ? 0 : -1}
                  aria-current={j === pos ? 'true' : undefined}
                  aria-label={`${f.number} ${f.title}. ${f.description}`}
                  className="block w-full cursor-pointer rounded-[1rem] [transform-style:preserve-3d]"
                >
                  <Folder folder={f} />
                </button>
              </li>
            ))}
          </motion.ul>
        </motion.div>
      </div>

      {/* 레퍼런스처럼 조작 버튼은 제목 바로 아래, 링 위에 둔다 */}
      <div className="order-1 mt-5 flex items-center gap-[0.375rem]">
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
      <p aria-live="polite" className="sr-only">{folders[mod(pos, n)].number} {folders[mod(pos, n)].title}</p>
    </section>
  );
}
