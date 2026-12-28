"use client";
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Image that opens like the logo frame, then drifts with the scroll. */
export function Parallax({ src, alt, ratio, sizes, className }: { src: string; alt: string; ratio: string; sizes: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".px-in", { clipPath: "inset(18% 18% 18% 18%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: root.current, start: "top 95%", end: "top 35%", scrub: true } });
      gsap.fromTo("img", { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }, { scope: root });
  return (
    <div ref={root} className={className}>
      <div className={`px-in relative overflow-hidden ${sizes === "100vw" ? "" : "rounded-[5px]"}`} style={{ aspectRatio: ratio }}>
        <Image src={src} alt={alt} fill quality={85} sizes={sizes} className="scale-[1.16] object-cover" />
      </div>
    </div>
  );
}
