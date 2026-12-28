import { useEffect, type RefObject } from "react";

const LIFE = 1300;
const MAX = 7;

/** Outlined words: the pointer rubs them out, and the line slowly comes back. `size` gives the radius of the spot. */
export function useRubOut(ref: RefObject<HTMLElement | null>, size: (box: DOMRect) => number) {
  useEffect(() => {
    const el = ref.current!;
    let spots: { x: number; y: number; t: number }[] = [];
    let raf = 0;
    let r = 0;
    const paint = (now: number) => {
      spots = spots.filter((s) => now - s.t < LIFE);
      el.style.maskImage = spots.map((s) => {
        const k = (now - s.t) / LIFE;
        const seen = Math.min(1, Math.max(1 - k * 12, k ** 2)).toFixed(3); // out fast, back slowly
        return `radial-gradient(circle ${r}px at ${s.x}px ${s.y}px, rgb(0 0 0 / ${seen}) 30%, #000)`;
      }).join(",");
      raf = spots.length ? requestAnimationFrame(paint) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      if (e.clientY < b.top - 60 || e.clientY > b.bottom + 60 || e.clientX < b.left - 60 || e.clientX > b.right + 60) return;
      r = size(b);
      const x = e.clientX - b.left, y = e.clientY - b.top, t = performance.now();
      const last = spots.at(-1);
      // Resting or creeping keeps the current spot open instead of piling up new ones
      if (last && Math.hypot(last.x - x, last.y - y) < r * 0.6) last.t = Math.max(last.t, t - LIFE / 12);
      else spots = [...spots.slice(1 - MAX), { x, y, t }];
      raf ||= requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      el.style.maskImage = "";
    };
  }, [ref, size]);
}
