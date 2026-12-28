"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import { allServices } from "@/content";

/** Full-width panel that drops from behind the header: picture on the left, every service on the right. */
export function MegaMenu({ open, onEnter, onPick }: { open: boolean; onEnter: (e: PointerEvent) => void; onPick: () => void }) {
  const [[now, before], setPair] = useState([0, 0]);
  const [seen, setSeen] = useState(false);
  if (open && !seen) setSeen(true); // The pictures load the first time the panel opens
  const show = (i: number) => setPair(([n, b]) => (n === i ? [n, b] : [i, n]));
  const s = allServices[now];
  return (
    <div id="mega" data-open={open} inert={!open} onPointerEnter={onEnter} data-lenis-prevent
      className={`mega absolute inset-x-0 top-0 max-h-svh overflow-y-auto bg-[#f1ebe5] text-ink pt-24 transition-[clip-path,visibility] ease-out-expo max-md:hidden ${open ? "visible duration-700 [clip-path:inset(0)]" : "invisible duration-400 [clip-path:inset(0_0_100%_0)]"}`}>
      <div className="gutter grid grid-cols-12 gap-8 pt-6 pb-10 xl:gap-14">
        <div className="relative col-span-5 min-h-[21rem] overflow-hidden rounded-[5px] bg-coal">
          {seen && allServices.map((v, i) => (
            <Image key={v.id} src={v.image.src} alt="" fill quality={85} sizes="40vw" loading="eager" style={{ objectPosition: v.image.pos }}
              className={`object-cover ${i === now ? "z-2 scale-100 transition-[clip-path,scale] duration-700 ease-out-expo [clip-path:inset(0)]" : i === before ? "z-1 [clip-path:inset(0)]" : "z-0 scale-115 [clip-path:inset(0_100%_0_0)]"}`} />
          ))}
          <div className="cap z-3 pt-20! text-bone">
            <p className="text-2xl font-bold">{s.name}</p>
            <p className="mt-1 text-[#d8ccc6]">{s.line}</p>
          </div>
        </div>
        <div className="col-span-7">
          <p className="display mega-in text-[clamp(2rem,3vw,3.2rem)] font-bold text-[#ff5a1f]">Services</p>
          <ul className="mt-5 grid-cols-2 gap-x-8 max-xl:gap-x-5 lg:grid lg:grid-flow-col lg:grid-rows-7">
            {allServices.map((v, i) => (
              <li key={v.id} className="mega-in" style={{ "--i": i + 1 } as React.CSSProperties}>
                <Link href={`/services#${v.id}`} onClick={onPick} onPointerEnter={() => show(i)} onFocus={() => show(i)}
                  className={`flex items-center gap-3 border-b border-[#d6cbc2] py-2.5 text-lg whitespace-nowrap transition-colors duration-200 max-xl:text-[0.95rem] max-lg:py-1.5 ${i === now ? "font-semibold text-[#ff5a1f]" : ""}`}>
                  <span aria-hidden="true" className={`h-2 shrink-0 bg-[#ff5a1f] transition-[width] duration-300 ease-out-expo ${i === now ? "w-5" : "w-0 -ml-3"}`} />
                  {v.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
