"use client";
import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { onReveal } from "@/lib/intro";
import { LightBars } from "./LightBars";

export function PageHero({ title, lead }: { title: string; lead: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const q = gsap.utils.selector(root);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let s: SplitText | undefined;
    const off = onReveal(() => {
      s = new SplitText(q(".ph-title"), { type: "chars", mask: "chars", aria: "auto" });
      gsap.from(s.chars, { yPercent: 115, duration: 1.1, ease: "expo.out", stagger: 0.03, delay: 0.2 });
      gsap.from(q(".ph-lead"), { opacity: 0, y: 24, duration: 1, ease: "expo.out", delay: 0.55 });
    });
    gsap.to(".ph-title", { yPercent: 40, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    return () => { off(); s?.revert(); };
  }, { scope: root });
  return (
    <section ref={root} className="relative flex min-h-[86svh] flex-col justify-end overflow-hidden">
      <div className="absolute inset-x-0 bottom-0 h-full"><LightBars /></div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-transparent md:bg-gradient-to-r md:from-20% md:via-ink/55" />
      <div className="gutter relative pt-32 pb-12 md:pb-16">
        <h1 className="ph-title display text-[clamp(3.4rem,13.5vw,14rem)] leading-[0.9]">{title}</h1>
        <p className="ph-lead mt-7 max-w-[38ch] text-xl leading-snug md:text-2xl">{lead}</p>
      </div>
    </section>
  );
}
