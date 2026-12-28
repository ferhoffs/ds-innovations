"use client";
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Silent looping video. It plays by itself, only while on screen, and stays paused for reduced motion. */
export function Clip({ src, poster, label, ratio, className }: { src: string; poster: string; label: string; /** Leave out to fill the parent, as a background */ ratio?: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current!;
    const wanted = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    // iPhone only autoplays a video that carries the muted attribute, and React sets just the property
    v.muted = v.defaultMuted = true;
    let seen = false;
    const start = () => {
      if (!seen || !wanted || document.hidden || !v.paused) return;
      v.play().then(unhook, (e: DOMException) => {
        // Low Power Mode refuses until the first tap anywhere on the page
        if (e.name === "NotAllowedError") for (const n of ["touchend", "click"]) window.addEventListener(n, start, { passive: true });
      });
    };
    const unhook = () => { for (const n of ["touchend", "click"]) window.removeEventListener(n, start); };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && wanted) start();
      else v.pause();
    }, { threshold: 0.1 });
    io.observe(v);
    document.addEventListener("visibilitychange", start); // iPhone pauses videos when the browser goes to the background
    return () => { io.disconnect(); unhook(); document.removeEventListener("visibilitychange", start); v.pause(); };
  }, []);
  useGSAP(() => {
    if (!ratio) return;
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".clip-in", { clipPath: "inset(18% 18% 18% 18% round 5px)" }, { clipPath: "inset(0% 0% 0% 0% round 5px)", ease: "power2.out", scrollTrigger: { trigger: root.current, start: "top 95%", end: "top 35%", scrub: true } });
    });
  }, { scope: root });

  return (
    <div ref={root} className={className}>
      <div className={`clip-in relative w-full overflow-hidden ${ratio ? "rounded-[5px]" : "h-full"}`} style={{ aspectRatio: ratio }}>
        <video ref={video} src={src} poster={poster} aria-label={label} autoPlay muted loop playsInline preload="metadata" className="h-full w-full object-cover" />
      </div>
    </div>
  );
}
