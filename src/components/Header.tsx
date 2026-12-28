"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { allServices, nav, site } from "@/content";
import { Logo } from "./Logo";
import { MegaMenu } from "./MegaMenu";

const Chevron = ({ up }: { up: boolean }) => <svg viewBox="0 0 24 24" className={`w-4 transition-transform duration-300 ${up ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg>;

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [mega, setMega] = useState(false);
  const [sub, setSub] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);

  // A short wait before closing forgives a pointer that cuts a corner
  const hover = (on: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMega(on), on ? 60 : 220);
  };
  const shut = () => { clearTimeout(timer.current); setMega(false); setOpen(false); };

  useEffect(() => {
    if (!mega) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const inside = document.activeElement?.closest("#mega");
      setMega(false);
      if (inside) toggle.current?.focus();
    };
    const out = (e: PointerEvent) => { if (!header.current?.contains(e.target as Node)) setMega(false); };
    window.addEventListener("keydown", esc);
    window.addEventListener("pointerdown", out);
    return () => { window.removeEventListener("keydown", esc); window.removeEventListener("pointerdown", out); };
  }, [mega]);

  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new Event("scroll:lock"));
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const wide = matchMedia("(min-width: 768px)");
    const close = () => setOpen(false);
    window.addEventListener("keydown", esc);
    wide.addEventListener("change", close);
    return () => {
      window.dispatchEvent(new Event("scroll:unlock"));
      window.removeEventListener("keydown", esc);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header ref={header} onPointerLeave={hover(false)} onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMega(false); }} className={`fixed inset-x-0 top-0 z-[100] ${mega ? "md:text-ink" : ""}`} style={{ viewTransitionName: "site-header" }}>
      <a href="#main" className="btn btn-hot sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10">Skip to content</a>
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink from-35% via-ink/85 via-70% to-transparent md:h-32 transition-opacity duration-500 ${solid || open ? "opacity-100" : "opacity-0"}`} />
      <MegaMenu open={mega} onEnter={hover(true)} onPick={shut} />
      <div className="gutter relative flex h-20 items-center justify-between md:h-24">
        <Link href="/" aria-label={`${site.name}, home`} onClick={shut} className="transition-colors duration-300 hover:text-ember">
          <Logo className="site-logo w-13 md:w-16" />
        </Link>
        <div className="flex items-center gap-4 md:gap-8 lg:gap-11">
          <nav aria-label="Main" className="hidden items-center gap-8 md:flex lg:gap-11">
            {nav.map((n) => n.href === "/services" ? (
              <div key={n.href} onPointerEnter={hover(true)} className="relative -my-8 flex items-center py-8">
                <Link href={n.href} onClick={shut} aria-current={path === n.href ? "page" : undefined} className={`link ${mega ? "link-on" : ""}`}>{n.label}</Link>
                {/* The way in for keyboards: it shows only while Tab is on it */}
                <button ref={toggle} type="button" aria-label="All services" aria-expanded={mega} aria-controls="mega" onClick={(e) => { clearTimeout(timer.current); const next = e.detail && matchMedia("(hover: hover)").matches ? true : !mega;
                  setMega(next);
                  // From the keyboard, go straight to the list
                  if (next && !e.detail) setTimeout(() => header.current?.querySelector<HTMLElement>("#mega a")?.focus({ preventScroll: true }), 60);
                }} className="pointer-events-none absolute left-full grid h-11 w-8 place-items-center opacity-0 focus-visible:opacity-100"><Chevron up={mega} /></button>
              </div>
            ) : (
              <Link key={n.href} href={n.href} onPointerEnter={hover(false)} onClick={shut} aria-current={path === n.href ? "page" : undefined} className="link">{n.label}</Link>
            ))}
          </nav>
          <Link href="/contact" onPointerEnter={hover(false)} onClick={shut} className="btn btn-hot max-md:min-h-11 max-md:px-4 max-md:py-2 max-[359px]:hidden">Get a Quote</Link>
          <button type="button" className="-mr-3 flex h-12 items-center gap-3 px-3 md:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            <span aria-hidden="true" className="relative block h-3 w-6">
              <span className={`absolute left-0 h-0.5 w-6 bg-bone transition-all duration-300 ${open ? "top-[5px] rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-0.5 bg-bone transition-all duration-300 ${open ? "top-[5px] w-6 -rotate-45" : "top-2.5 w-4"}`} />
            </span>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <div id="menu" data-lenis-prevent inert={!open} className={`fixed inset-0 -z-10 flex flex-col overflow-y-auto bg-ink pt-24 pb-12 transition-[clip-path,visibility] duration-600 ease-out-expo md:hidden ${open ? "visible [clip-path:inset(0)]" : "invisible [clip-path:inset(0_0_100%_0)]"}`}>
        <nav aria-label="Mobile" className="gutter mt-auto flex flex-col gap-2">
          {[{ href: "/", label: "Home" }, ...nav].map((n) => (
            <div key={n.href}>
              <div className="flex items-center justify-between">
                <Link href={n.href} onClick={shut} aria-current={path === n.href ? "page" : undefined} className="display py-2 text-[13vw] aria-[current=page]:text-ember">{n.label}</Link>
                {n.href === "/services" && <button type="button" aria-label="All services" aria-expanded={sub} aria-controls="menu-services" onClick={() => setSub(!sub)} className="grid h-13 w-13 place-items-center rounded-full bg-[#241814] [&_svg]:w-6"><Chevron up={sub} /></button>}
              </div>
              {n.href === "/services" && (
                <ul id="menu-services" hidden={!sub} className="border-l-2 border-ember py-1 pl-5">
                  {allServices.map((s) => <li key={s.id}><Link href={`/services#${s.id}`} onClick={shut} className="block py-2 text-lg">{s.name}</Link></li>)}
                </ul>
              )}
            </div>
          ))}
          <a href={site.contact.phoneHref} className="mt-6 text-xl text-ash">{site.contact.phone}</a>
        </nav>
      </div>
    </header>
  );
}
