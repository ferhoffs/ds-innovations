"use client";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { LOGO_PATHS, LOGO_VIEWBOX } from "@/lib/logo";

const COLS = 14;

/**
 * The logo is drawn as a hot outline, fills from the bottom like an equaliser,
 * then flies to its place at the top left of the header.
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(() => {
    const html = document.documentElement;
    if (html.classList.contains("no-intro") || html.classList.contains("intro-done")) return;
    window.dispatchEvent(new Event("scroll:lock"));
    html.style.overflow = "hidden";
    const lift = () => {
      html.classList.add("intro-lift");
      window.dispatchEvent(new Event("intro:lift"));
    };
    const finish = () => {
      html.classList.add("intro-done");
      html.style.overflow = "";
      try { sessionStorage.setItem("ds-intro", "1"); } catch {}
      window.dispatchEvent(new Event("scroll:unlock"));
      setGone(true);
    };
    const flight = () => {
      const from = root.current!.querySelector(".intro-mark")!.getBoundingClientRect();
      const to = document.querySelector(".site-logo")!.getBoundingClientRect();
      return { x: to.left + to.width / 2 - from.left - from.width / 2, y: to.top + to.height / 2 - from.top - from.height / 2, scale: to.width / from.width };
    };
    const tl = gsap.timeline({ onComplete: finish, delay: 0.15 });
    tl.set(".intro-mark", { autoAlpha: 1 })
      .fromTo(".intro-line", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.25, ease: "power2.inOut", stagger: 0.11 })
      .fromTo(".intro-bar", { attr: { y: 1001, height: 0 } }, { attr: { y: 201, height: 800 }, duration: 0.7, ease: "power3.inOut", stagger: { each: 0.028, from: "center" } }, "-=0.35")
      .to(".intro-lines", { opacity: 0, duration: 0.35 }, "-=0.2")
      // The 3D scene takes a moment to build and blocks the main thread, so it
      // is built here, while the finished logo is standing still.
      .add(() => {
        if (!document.querySelector("[data-stage]")) return;
        tl.pause();
        let done = false;
        const go = () => { if (!done) { done = true; tl.play(); } };
        window.addEventListener("stage:ready", go, { once: true });
        window.setTimeout(go, 3500);
        html.classList.add("intro-hold");
        window.dispatchEvent(new Event("intro:hold"));
      }, "+=0.1")
      .addLabel("fly", "+=0.12")
      .call(lift, [], "fly+=0.25")
      .to(".intro-mark", { x: () => flight().x, y: () => flight().y, scale: () => flight().scale, duration: 1.05, ease: "expo.inOut" }, "fly")
      .to(".intro-col", { scaleY: 0, duration: 0.8, ease: "expo.inOut", stagger: { each: 0.03, from: "end" } }, "fly+=0.15");
    const skip = () => tl.timeScale(4);
    root.current!.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      window.removeEventListener("keydown", skip);
      html.style.overflow = "";
    };
  }, { scope: root });

  if (gone) return null;
  const step = 860 / COLS;
  return (
    <div ref={root} className="intro fixed inset-0 z-[200]" aria-hidden="true">
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLS }, (_, i) => <div key={i} className="intro-col -mr-px h-full flex-1 origin-top bg-ink" />)}
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <svg viewBox={LOGO_VIEWBOX} className="intro-mark invisible w-[min(52vw,46svh)] overflow-visible">
          <defs>
            <clipPath id="intro-eq">
              {Array.from({ length: COLS }, (_, i) => <rect key={i} className="intro-bar" x={195 + i * step} y="201" width={step + 1} height="800" />)}
            </clipPath>
            <linearGradient id="intro-hot" gradientUnits="userSpaceOnUse" x1="209" y1="991" x2="1045" y2="211">
              <stop stopColor="#ff2a00" /><stop offset=".55" stopColor="#ff8a1f" /><stop offset="1" stopColor="#ffd77a" />
            </linearGradient>
          </defs>
          <g className="intro-lines" fill="none" stroke="url(#intro-hot)" strokeWidth="5" style={{ filter: "drop-shadow(0 0 14px #ff4a10)" }}>
            {Object.values(LOGO_PATHS).map((d) => <path key={d} className="intro-line" d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />)}
          </g>
          <g clipPath="url(#intro-eq)" fill="#f6f0ec">
            {Object.values(LOGO_PATHS).map((d) => <path key={d} d={d} />)}
          </g>
        </svg>
      </div>
    </div>
  );
}
