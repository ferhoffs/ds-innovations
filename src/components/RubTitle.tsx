"use client";
import { useRef } from "react";
import { useRubOut } from "@/lib/rub";

const size = (b: DOMRect) => Math.max(70, b.height * 0.85);

/** Outlined section title with the same pointer effect as DARK SIDE in the hero. */
export function RubTitle({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useRubOut(ref, size);
  return <h2 ref={ref} className={`rub ${className}`}>{children}</h2>;
}
