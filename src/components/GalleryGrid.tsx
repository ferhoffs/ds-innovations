"use client";
import Image from "next/image";
import { startTransition, useCallback, useEffect, useRef, useState, ViewTransition } from "react";
import { gallery, services, type Shot } from "@/content";

const FILTERS = [{ id: "all", name: "All" }, ...services.map((s) => ({ id: s.id as string, name: s.name }))];

/** Filtering reflows and opening a photo morphs it, both through the View Transitions API. */
export function GalleryGrid() {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<Shot | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const list = gallery.filter((g) => filter === "all" || g.cat === filter);

  const show = (g: Shot | null) => startTransition(() => setOpen(g));
  const close = useCallback(() => {
    startTransition(() => setOpen(null));
    trigger.current?.focus({ preventScroll: true });
  }, []);
  const at = open ? list.findIndex((g) => g.id === open.id) : -1;
  const step = useCallback((d: number) => {
    if (at >= 0) startTransition(() => setOpen(list[(at + d + list.length) % list.length]));
  }, [at, list]);

  const isOpen = !!open;
  useEffect(() => {
    if (!isOpen) return;
    window.dispatchEvent(new Event("scroll:lock"));
    document.documentElement.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.documentElement.style.overflow = "";
      window.dispatchEvent(new Event("scroll:unlock"));
    };
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "Tab") {
        const b = [...dialog.current!.querySelectorAll<HTMLElement>("button")];
        const i = b.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [isOpen, close, step]);

  return (
    <section className="gutter pb-20">
      <div role="group" aria-label="Filter photos" className="flex flex-wrap gap-x-8 gap-y-2 py-10 text-xl">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => startTransition(() => setFilter(f.id))} className={`link min-h-11 cursor-pointer ${filter === f.id ? "link-on" : "text-ash hover:text-bone"}`}>{f.name}</button>
        ))}
      </div>
      <div className="columns-1 gap-4 sm:columns-2 md:gap-6 lg:columns-3">
        {list.map((g, i) => (
          <ViewTransition key={g.id} default="tile">
            <button type="button" onClick={(e) => { trigger.current = e.currentTarget; show(g); }} className="group mb-4 block w-full cursor-pointer break-inside-avoid text-left md:mb-6">
              <span className="relative block overflow-hidden rounded-[5px] bg-coal" style={{ aspectRatio: `${g.w}/${g.h}` }}>
                {open?.id !== g.id && (
                  <ViewTransition name={`shot-${g.id}`} share="morph" default="none">
                    <Image src={g.src} alt="" fill priority={i < 3} quality={85} sizes="(min-width:1024px) 32vw, (min-width:640px) 48vw, 94vw" className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-105" />
                  </ViewTransition>
                )}
                <span className="cap cap-soft">{g.title}</span>
              </span>
            </button>
          </ViewTransition>
        ))}
      </div>
      {open && (
        <ViewTransition enter="auto" exit="auto" default="none">
          <div ref={dialog} role="dialog" aria-modal="true" aria-label={open.title} className="fixed inset-0 z-[150] flex flex-col bg-ink/95" onClick={(e) => e.target === e.currentTarget && close()}>
            <div className="flex min-h-0 flex-1 items-center justify-center p-4 md:p-10" onClick={(e) => e.target === e.currentTarget && close()}>
              <ViewTransition key={open.id} name={`shot-${open.id}`} share="morph" default="none">
                <Image src={open.src} alt={open.title} width={open.w} height={open.h} quality={85} sizes="94vw" className="max-h-full w-auto max-w-full rounded-[5px] object-contain" />
              </ViewTransition>
            </div>
            <div className="gutter flex flex-wrap items-center justify-between gap-4 pb-6">
              <p className="text-lg font-semibold">{open.title}</p>
              <div className="flex gap-2">
                <button type="button" className="btn btn-dark" onClick={() => step(-1)}>Previous</button>
                <button type="button" className="btn btn-dark" onClick={() => step(1)}>Next</button>
                <button type="button" className="btn btn-hot" onClick={close}>Close</button>
              </div>
            </div>
          </div>
        </ViewTransition>
      )}
    </section>
  );
}
