"use client";
import { useEffect, useRef } from "react";

// Simplified state outline, longitude and latitude
const TX: [number, number][] = [[-103.04, 36.5], [-100, 36.5], [-100, 34.56], [-99.2, 34.3], [-98.1, 34.1], [-97.2, 33.85], [-96.6, 33.85], [-95.5, 33.9], [-94.48, 33.64], [-94.04, 33.55], [-94.04, 31.99], [-93.8, 31.6], [-93.53, 31.1], [-93.7, 30.3], [-93.84, 29.7], [-94.7, 29.35], [-95.1, 29.1], [-96.4, 28.35], [-97.2, 27.6], [-97.4, 26.9], [-97.15, 25.95], [-98.2, 26.05], [-99.1, 26.4], [-99.5, 27.5], [-100.3, 28.3], [-100.7, 29.1], [-101.4, 29.77], [-102.3, 29.88], [-102.7, 29.7], [-102.9, 29.2], [-103.3, 29], [-104.5, 29.65], [-104.9, 30.6], [-106, 31.4], [-106.6, 31.9], [-106.6, 32], [-103.06, 32]];
const K = 0.857;
const P = TX.map(([x, y]) => [(x + 106.8) * K, 36.7 - y] as const);
const DAL = [(-96.8 + 106.8) * K, 36.7 - 32.78] as const;
const W = 13.4 * K;
const H = 10.9;
const inside = (x: number, y: number) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

/** Halftone Texas with a pulse going out from Dallas. */
export function TexasMap() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = 0.205;
    const dots: [number, number, number][] = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (inside(x, y)) dots.push([x, y, Math.hypot(x - DAL[0], y - DAL[1])]);
    let raf = 0;
    const draw = (now: number) => {
      const k = c.width / W;
      g.clearRect(0, 0, c.width, c.height);
      const t = calm ? 0.9 : now / 1000;
      for (const [x, y, d] of dots) {
        const w = Math.pow(Math.max(0, Math.sin(d * 1.5 - t * 1.9)), 6) * Math.exp(-d * 0.24);
        const core = Math.exp(-d * d * 3.2);
        const e = Math.min(1, w + core);
        g.fillStyle = `rgb(${88 + e * 167},${62 + e * 100},${52 - e * 10})`;
        g.beginPath();
        g.arc(x * k, y * k, (0.034 + e * 0.062) * k, 0, 7);
        g.fill();
      }
      if (!calm) raf = requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio, 2);
      c.width = c.clientWidth * d;
      c.height = (c.width * H) / W;
      if (calm) draw(0);
    });
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(draw);
    });
    io.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);
  return (
    <div className="relative" style={{ aspectRatio: `${W}/${H}` }}>
      <canvas ref={ref} role="img" aria-label="Map of Texas with Dallas highlighted" className="h-full w-full" />
      <span aria-hidden="true" className="absolute -translate-y-1/2 pl-9 text-lg font-semibold [text-shadow:0_0_12px_#1d1c1c,0_0_6px_#1d1c1c]" style={{ left: `${(DAL[0] / W) * 100}%`, top: `${(DAL[1] / H) * 100}%` }}>Dallas</span>
    </div>
  );
}
