"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { services, site } from "@/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { onHold, onReveal } from "@/lib/intro";
import { BassButton, BassDock } from "./BassButton";
import { GhostTitle } from "./GhostTitle";
import { LightBars } from "./LightBars";
import { RubTitle } from "./RubTitle";
import { stageDefaults, type StageState } from "@/three/state";

const loadStage = () => import("./Stage");
const Stage = dynamic(loadStage, { ssr: false });

/**
 * Hero and services share one sticky viewport and one 3D object. Scrolling
 * turns the object over; each time it comes round it is a different part.
 * The next section overlaps the last screen, so it must pull itself up by 100svh.
 */
export function Showpiece() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<StageState>({ ...stageDefaults, enter: 0 });
  const [build, setBuild] = useState(false);
  useEffect(() => {
    void loadStage();
    return onHold(() => setBuild(true));
  }, []);

  useGSAP(() => {
    const s = stage.current;
    // The reveal can be fired from inside the intro timeline, so resolve targets here
    const q = gsap.utils.selector(root);
    const off = onReveal(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        s.enter = 1;
        return;
      }
      gsap.to(s, { enter: 1, duration: 1.9, ease: "expo.out" });
      gsap.from(q(".hero-word > span"), { yPercent: 60, opacity: 0, duration: 1.3, ease: "expo.out", stagger: 0.12 });
      gsap.from(q(".hero-copy > *"), { y: 28, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.09, delay: 0.35 });
    });

    const mm = gsap.matchMedia();
    mm.add({ wide: "(min-width: 900px)", tall: "(max-width: 899px)", portrait: "(orientation: portrait)" }, (c) => {
      const wide = c.conditions!.wide;
      const hero = wide ? { x: 0, y: 0.0, scale: 0.98 } : { x: 0, y: 0.06, scale: Math.min(0.66, (innerWidth / innerHeight) * 1.12) };
      const panels = gsap.utils.toArray<HTMLElement>(".svc-panel", root.current);
      // On phones the object sits midway between the header and the highest title, whatever the screen height
      const between = () => {
        const box = panels[0].getBoundingClientRect();
        // A phone on its side has no room above the title, so the object goes beside it
        if (box.width > box.height) return { x: 0.24, y: -0.08, scale: 1 };
        const head = document.querySelector("header > .gutter")!.clientHeight;
        const text = Math.min(...panels.map((p) => p.firstElementChild!.getBoundingClientRect().top)) - box.top;
        // At scale 1 the widest object, the road wheel, is 0.7 of the screen height
        const scale = Math.min(0.72, (box.width / box.height) * 1.2, ((text - head) / box.height) * 1.3);
        return { x: 0, y: 0.5 - (head + text) / 2 / box.height, scale };
      };
      const svc = wide ? { x: 0.22, y: -0.02, scale: 1.08 } : between();
      Object.assign(s, hero, { side: 0, turn: 0, roll: 0, explode: 0 });

      gsap.set(panels, { autoAlpha: 0 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.7 },
      });
      // Hero opens, the subwoofer comes apart, then snaps back together as it finishes the turn
      tl.to(".hero-word-l", { xPercent: wide ? -115 : -160, opacity: 0, duration: 0.8, ease: "power2.in" }, 0)
        .to(".hero-word-r", { xPercent: wide ? 115 : 160, opacity: 0, duration: 0.8, ease: "power2.in" }, 0)
        .to(".hero-copy", { autoAlpha: 0, y: -60, duration: 0.35 }, 0)
        .to(".hero-bars", { opacity: 0.4, duration: 0.8 }, 0)
        .to(s, { turn: 1.3, explode: 0.85, scale: hero.scale * (wide ? 0.98 : 0.74), x: wide ? 0.06 : 0.09, duration: 0.6, ease: "power2.inOut" }, 0)
        .fromTo(".blow", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, 0.42)
        .to(".blow", { autoAlpha: 0, y: -40, duration: 0.2 }, 1.0)
        .to(s, { turn: 1.62, duration: 0.4 }, 0.6)
        .to(s, { turn: Math.PI * 2, ...svc, duration: 0.65, ease: "power2.inOut" }, 1.0)
        .to(s, { explode: 0, duration: 0.5, ease: "power3.in" }, 1.0);
      panels.forEach((p, i) => {
        const at = 1.65 + i * 1.35;
        const bits = p.querySelectorAll(".svc-bit");
        tl.to(p, { autoAlpha: 1, duration: 0.01 }, at - 0.28)
          .fromTo(p.querySelector(".svc-name"), { yPercent: 105 }, { yPercent: 0, duration: 0.35, ease: "power3.out" }, at - 0.28)
          .fromTo(bits, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: "power2.out" }, at - 0.2);
        const end = at + 0.75;
        if (i < panels.length - 1) {
          tl.to(p.querySelector(".svc-name"), { yPercent: -105, duration: 0.3, ease: "power2.in" }, end)
            .to(bits, { y: -30, opacity: 0, duration: 0.22, stagger: 0.02 }, end)
            .to(p, { autoAlpha: 0, duration: 0.01 }, end + 0.31)
            .to(s, { side: i + 1, duration: 0.7, ease: "power2.inOut" }, end - 0.05);
          // The road wheel arrives in pieces and assembles in view
          if (i === 1) tl.to(s, { explode: 1, duration: 0.01 }, end).to(s, { explode: 0, duration: 0.62, ease: "power2.inOut" }, end + 0.4);
        } else {
          // The wheel fades where it stands while the next section rises over the same screen
          const out = at + 0.55;
          tl.to(p, { autoAlpha: 0, duration: 0.28 }, out)
            .to("[data-stage], .hero-bars", { opacity: 0, duration: 0.5 }, out)
            .to(".svc-meter", { scaleX: 1, duration: out - 0.8 }, 0.8)
            .to(".svc-meter", { opacity: 0, duration: 0.2 }, out)
            .set({}, {}, out + 0.92); // 0.92 is one screen of scroll, the overlap with the next section
        }
      });
      return () => gsap.set(panels, { clearProps: "all" });
    });
    ScrollTrigger.sort();
    // Phone sizes are measured, so measure again when the width changes. Height alone is just the address bar.
    let width = innerWidth, wait = 0;
    const resized = () => {
      if (innerWidth === width) return;
      width = innerWidth;
      clearTimeout(wait);
      if (width < 900) wait = window.setTimeout(() => gsap.matchMediaRefresh(), 200);
    };
    window.addEventListener("resize", resized);
    return () => { off(); clearTimeout(wait); window.removeEventListener("resize", resized); mm.revert(); };
  }, { scope: root });

  return (
    <section ref={root} className="relative h-[734svh]" aria-label="What we do">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="hero-bars absolute inset-x-0 bottom-0 h-[82%]"><LightBars /></div>
        <h1 className="sr-only">{site.name}: high end audio, custom interiors and custom wheels in Dallas, Texas</h1>
        <GhostTitle />
        <div data-stage className="absolute inset-0">{build && <Stage state={stage} />}</div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent md:hidden" />

        <div className="hero-copy gutter absolute inset-x-0 bottom-0 flex flex-col gap-6 pb-8 max-[900px]:[@media(max-height:740px)]:gap-4 max-[900px]:[@media(max-height:740px)]:pb-5 md:flex-row md:items-end md:justify-between md:pb-12">
          <p className="max-w-[21ch] text-2xl leading-tight md:text-[clamp(1.6rem,2.3vw,2.5rem)]">
            High end audio, custom interiors and custom wheels. <span className="text-amber">Dallas, Texas.</span>
          </p>
          <div className="flex items-center gap-2 max-md:justify-between sm:gap-3">
            <BassButton />
            <Link href="/contact" className="btn btn-hot max-md:order-first">Start a build</Link>
          </div>
        </div>

        <p className="blow display gutter invisible absolute inset-x-0 bottom-[7svh] text-[clamp(2.2rem,5.2vw,5.4rem)]">Built from<br />the inside out.</p>

        {services.map((sv) => (
          <div key={sv.id} className="svc-panel gutter invisible absolute inset-0 flex flex-col justify-end pb-9 min-[900px]:justify-center min-[900px]:pb-0">
            <div className="max-w-[40rem] min-[900px]:w-[52vw]">
              <RubTitle className="-m-1 w-fit overflow-hidden p-1"><span className="svc-name display outlined block text-[15.5vw] min-[900px]:text-[min(8.4vw,17svh)]">{sv.name}</span></RubTitle>
              <p className="svc-bit mt-3 max-w-[26ch] text-xl leading-snug min-[900px]:mt-5 min-[900px]:text-[clamp(1.4rem,1.9vw,2rem)]">{sv.line}</p>
              <ul className="svc-bit mt-5 hidden w-max gap-x-10 gap-y-2 whitespace-nowrap text-ash min-[900px]:grid min-[1360px]:grid-cols-[auto_auto]">
                {sv.items.map((t) => <li key={t} className="dot">{t}</li>)}
              </ul>
              <Link href={`/services#${sv.id}`} aria-label={`See Services: ${sv.name}`} className="svc-bit btn btn-hot mt-6 min-[900px]:mt-8">See Services</Link>
            </div>
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 h-1"><div className="svc-meter h-full origin-left scale-x-0 bg-gradient-to-r from-ember via-amber to-gold" /></div>
      </div>
      <BassDock />
    </section>
  );
}
