"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gallery } from "@/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** On wide screens vertical scroll drives the strip sideways. On phones it is a normal swipe. */
export function GalleryStrip() {
  const root = useRef<HTMLElement>(null);
  const hinted = useRef(false);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const track = root.current!.querySelector<HTMLElement>(".gs-track")!;
      const dist = () => track.scrollWidth - innerWidth;
      const fit = () => { root.current!.style.height = `${innerHeight + dist()}px`; };
      fit();
      const move = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true, onRefreshInit: fit } });
      gsap.utils.toArray<HTMLElement>(".gs-img", root.current).forEach((im) => {
        gsap.fromTo(im, { xPercent: -7 }, { xPercent: 7, ease: "none", scrollTrigger: { trigger: im.parentElement, containerAnimation: move, start: "left right", end: "right left", scrub: true } });
      });
      return () => { root.current?.style.removeProperty("height"); };
    });
    // Phones: one light push, the first time the strip comes into view, shows there is more to the side
    mm.add("(max-width: 899px) and (prefers-reduced-motion: no-preference)", () => {
      const track = root.current!.querySelector<HTMLElement>(".gs-track")!;
      const push = gsap.timeline({ paused: true })
        .to(track.children, { x: -64, duration: 0.5, ease: "power2.out", stagger: 0.03 })
        .to(track.children, { x: 0, duration: 0.95, ease: "back.out(1.5)", stagger: 0.03 }, "+=0.06");
      // A visitor who is already swiping doesn't need the hint
      const stop = () => { hinted.current = true; push.progress(1); };
      ScrollTrigger.create({
        trigger: track, start: "center 72%", once: true,
        onEnter: () => {
          if (hinted.current || track.scrollLeft > 4) return;
          hinted.current = true;
          push.play();
        },
      });
      track.addEventListener("touchstart", stop, { passive: true, once: true });
      return () => track.removeEventListener("touchstart", stop);
    });
  }, { scope: root });
  return (
    <section ref={root} className="relative" aria-label="Gallery preview">
      <div className="overflow-hidden min-[900px]:sticky min-[900px]:top-0 min-[900px]:flex min-[900px]:h-svh min-[900px]:items-center motion-reduce:min-[900px]:static motion-reduce:min-[900px]:h-auto">
        <div className="gs-track gutter flex scroll-px-[clamp(1.25rem,4vw,4.5rem)] snap-x snap-mandatory items-center gap-4 overflow-x-auto py-6 [scrollbar-width:none] min-[900px]:w-max min-[900px]:gap-[3vw] min-[900px]:overflow-visible motion-reduce:min-[900px]:w-auto motion-reduce:min-[900px]:overflow-x-auto">
          <div className="flex w-[78vw] shrink-0 snap-start flex-col justify-center gap-8 self-stretch min-[900px]:justify-between py-2 min-[900px]:w-[30vw]">
            <h2 className="display text-[clamp(3rem,6.4vw,7rem)]">Look closer.</h2>
            <div>
              <p className="max-w-[34ch] text-lg text-ash">Cones, stitching, spokes. The finish is in the parts most people walk past.</p>
              <div className="mt-6 flex items-center gap-4">
                <Link href="/gallery" className="btn btn-hot">Open the gallery</Link>
              </div>
            </div>
          </div>
          {gallery.map((g) => (
            <figure key={g.id} className="relative shrink-0 snap-start h-[58svh] min-[900px]:h-[66svh] max-w-[84vw] overflow-hidden rounded-[5px] min-[900px]:max-w-none" style={{ aspectRatio: `${g.w}/${g.h}` }}>
              <Image src={g.src} alt={g.title} fill quality={85} sizes={g.w > g.h ? "(min-width:900px) 60vw, 84vw" : "(min-width:900px) 30vw, 84vw"} className="gs-img scale-[1.16] object-cover" />
              <figcaption className="cap cap-soft">{g.title}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
