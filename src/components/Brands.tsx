"use client";
import { useRef } from "react";
import { brands } from "@/content";
import { gsap, useGSAP } from "@/lib/gsap";

/** Three rows of names, one per service, sliding against each other with the scroll. */
export function Brands() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".br-row", root.current).forEach((row, i) => {
        const d = () => -(row.scrollWidth - innerWidth);
        gsap.fromTo(row, { x: () => (i % 2 ? d() : 0) }, { x: () => (i % 2 ? 0 : d()), ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true } });
      });
    });
  }, { scope: root });
  return (
    <section ref={root} className="overflow-hidden py-28 md:py-40">
      <div className="gutter mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16">
        <h2 className="display text-[clamp(2.2rem,4.4vw,4.6rem)]">Names we install.</h2>
        <p className="max-w-[40ch] text-ash">Have something else in mind? Ask. If it fits the car and the budget, we will source it.</p>
      </div>
      <div className="flex flex-col gap-2 md:gap-4">
        {brands.map((b) => (
          <ul key={b.group} aria-label={b.group} className="br-row gutter flex w-max gap-[0.55em] text-[clamp(3.2rem,8.6vw,9rem)] leading-[1.08] motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:text-5xl">
            {b.items.map((n) => (
              <li key={n.name} className="display flex items-center text-[#8a7a73] transition-colors duration-500 hover:text-ember hover:duration-75">
                {n.logo
                  ? <span role="img" aria-label={n.name} className="block h-[0.8em] bg-current" style={{ aspectRatio: n.ratio, mask: `url(${n.logo}) center / contain no-repeat` }} />
                  : n.name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
