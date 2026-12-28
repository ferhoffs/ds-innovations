"use client";
import Link from "next/link";
import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { Clip } from "./Clip";

export function Statement() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const split = new SplitText(".st-text", { type: "words", aria: "auto" });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.fromTo(split.words, { opacity: 0, y: calm ? 0 : 90, rotate: calm ? 0 : 5 }, { opacity: 1, y: 0, rotate: 0, stagger: 0.1, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: ".st-text", start: "top 88%", end: "top 30%", scrub: 0.6 } });
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".st-rise", { y: 60, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: ".st-rise", start: "top 88%" } });
    });
    return () => split.revert();
  }, { scope: root });
  return (
    <section ref={root} className="gutter relative z-10 -mt-[100svh] grid items-center gap-14 pt-16 pb-28 md:grid-cols-12 md:gap-8 md:pt-24 md:pb-20">
      <div className="md:col-span-6">
        <h2 className="st-text display text-[clamp(2.1rem,4.3vw,4.7rem)] leading-[1.02]">Every car leaves the factory with one side. We build the other.</h2>
        <p className="st-rise mt-9 max-w-[52ch] text-lg text-ash">
          Dark Side Innovations is a Dallas shop for people who notice the details: how low the bass goes, how the leather meets the dash, how the wheel fills the arch. One team handles all of it, so the parts belong together when you turn the key.
        </p>
        <div className="st-rise mt-8"><Link href="/about" className="link link-on text-lg font-semibold">About the shop</Link></div>
      </div>
      <Clip src="/video/wheels.mp4" poster="/video/wheels.webp" label="Side views of cars with different custom wheels" ratio="1/1" className="md:col-span-6" />
    </section>
  );
}
