"use client";
import { useEffect } from "react";

/** Tells the button under the mouse where the pointer is, so its light can follow. */
export function ButtonLight() {
  useEffect(() => {
    const f = (e: PointerEvent) => {
      const b = e.pointerType === "mouse" && (e.target as Element).closest?.<HTMLElement>(".btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", `${e.clientX - r.left}px`);
      b.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("pointerover", f, { passive: true });
    window.addEventListener("pointermove", f, { passive: true });
    return () => { window.removeEventListener("pointerover", f); window.removeEventListener("pointermove", f); };
  }, []);
  return null;
}
