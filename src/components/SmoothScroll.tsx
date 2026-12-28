"use client";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const path = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.11, anchors: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(raf);
    const stop = () => l.stop();
    const start = () => l.start();
    window.addEventListener("scroll:lock", stop);
    window.addEventListener("scroll:unlock", start);
    return () => {
      window.removeEventListener("scroll:lock", stop);
      window.removeEventListener("scroll:unlock", start);
      gsap.ticker.remove(raf);
      l.destroy();
    };
  }, []);

  // Links start the next page at the top. Back and forward keep their position.
  const popped = useRef(false);
  const last = useRef(path);
  useEffect(() => {
    const f = () => { popped.current = true; };
    window.addEventListener("popstate", f);
    return () => window.removeEventListener("popstate", f);
  }, []);
  useLayoutEffect(() => {
    if (last.current === path) return;
    last.current = path;
    if (!popped.current && !location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      lenis.current?.scrollTo(0, { immediate: true, force: true });
    }
    popped.current = false;
  }, [path]);

  useEffect(() => {
    lenis.current?.resize();
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => clearTimeout(id);
  }, [path]);

  return null;
}
