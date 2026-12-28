"use client";
import { useRef, useState, type PointerEvent } from "react";
import { reviewClip, reviews } from "@/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { Clip } from "./Clip";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One glass card at a time over the edge of a video. Swipe, drag or use the arrows. */
export function Reviews() {
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const dir = useRef(0);
  const busy = useRef(false);
  const [i, setI] = useState(0);
  const r = reviews[i];

  // First appearance, as the section scrolls in
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ scrollTrigger: { trigger: card.current, start: "top 82%" } })
        .from(card.current, { xPercent: -28, opacity: 0, rotateY: 24, duration: 1.3, ease: "expo.out" })
        .from(".rv-line", { scaleX: 0, duration: 1.1, ease: "expo.inOut" }, 0.15)
        .from(".rv-bit", { y: 34, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.12 }, 0.35);
    });
  }, { scope: root });

  // Every change after that
  useGSAP(() => {
    const d = dir.current;
    if (!d) return;
    busy.current = false;
    if (calm()) return;
    gsap.fromTo(card.current, { x: d * 90, opacity: 0, rotateY: d * -16 }, { x: 0, opacity: 1, rotateY: 0, duration: 0.8, ease: "expo.out" });
    gsap.fromTo(".rv-bit", { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.08, delay: 0.08 });
  }, { scope: root, dependencies: [i] });

  const go = (d: number) => {
    if (busy.current) return;
    busy.current = true;
    dir.current = d;
    const next = () => setI((v) => (v + d + reviews.length) % reviews.length);
    if (calm()) next();
    else gsap.to(card.current, { x: d * -90, opacity: 0, rotateY: d * 12, duration: 0.26, ease: "power2.in", overwrite: true, onComplete: next });
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button || busy.current) return;
    from.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (from.current !== null && !calm()) gsap.set(card.current, { x: (e.clientX - from.current) * 0.5 });
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (from.current === null) return;
    const dx = e.clientX - from.current;
    from.current = null;
    if (e.type === "pointerup" && Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
    else gsap.to(card.current, { x: 0, duration: 0.5, ease: "expo.out" });
  };

  return (
    <section ref={root} aria-labelledby="reviews" className="relative flex flex-col justify-center overflow-hidden py-20 md:pt-32 lg:min-h-svh md:pb-10">
      <Clip {...reviewClip} className="absolute inset-0" />
      {/* Darkens the left for the words and melts the edges into the sections around it */}
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,#1d1c1c,#1d1c1c00_26%,#1d1c1c00_80%,#1d1c1c),linear-gradient(to_right,#06040499,#0604041a_60%,transparent)]" />
      <div className="gutter relative w-full">
        <h2 id="reviews" className="display mb-8 text-[clamp(2.2rem,min(4.4vw,8.5svh),4.6rem)] md:mb-[min(2.5rem,4svh)]">From the driver&apos;s seat.</h2>
        <div className="grid items-center md:grid-cols-12">
          <div className="relative z-10 [perspective:1200px] md:col-span-7 md:col-start-1 lg:pr-[4vw] md:row-start-1">
            <div ref={card} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
              className="glass flex rounded-[24px] min-h-[16rem] cursor-grab touch-pan-y flex-col justify-between gap-7 p-6 select-none active:cursor-grabbing md:min-h-[min(17rem,36svh)] md:p-8">
              <div aria-hidden="true" className="rv-line h-0.5 w-24 origin-left bg-gradient-to-r from-ember to-gold" />
              <blockquote aria-live="polite" className="rv-bit text-[clamp(1.25rem,1.75vw,1.9rem)] leading-[1.35] text-pretty">&ldquo;{r.quote}&rdquo;</blockquote>
              <p className="rv-bit"><span className="block font-bold">{r.name}</span><span className="text-[#f3cdbd]">{r.car}</span></p>
            </div>
            <div className="mt-5 flex items-center gap-2">
              {([[-1, "Previous review"], [1, "Next review"]] as const).map(([d, label]) => (
                <button key={d} type="button" aria-label={label} onClick={() => go(d)} className="btn btn-dark w-18 justify-center px-0!">
                  <svg viewBox="0 0 24 24" className={`w-7 ${d < 0 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><path d="M2 12h20M16 6l6 6-6 6" /></svg>
                </button>
              ))}
              <span className="ml-3 font-semibold tabular-nums">{i + 1} of {reviews.length}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
