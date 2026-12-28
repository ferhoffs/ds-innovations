"use client";
import { useRef } from "react";
import { useRubOut } from "@/lib/rub";

const size = () => Math.max(90, innerWidth * 0.085);

/** Outlined words behind the subwoofer. The pointer rubs them out, and the line slowly comes back. */
export function GhostTitle() {
  const ref = useRef<HTMLDivElement>(null);
  useRubOut(ref, size);
  return (
    <div ref={ref} aria-hidden="true" className="display ghost gutter pointer-events-none absolute inset-x-0 top-[max(11svh,5.2rem)] flex flex-col text-[min(31vw,15svh)] leading-[0.86] select-none md:top-[13svh] md:flex-row md:justify-between md:text-[15.6vw]">
      {/* The margins cancel the blank space inside D and E, so their strokes sit on the page margins like the logo */}
      <span className="hero-word hero-word-l -ml-[calc(0.047em-2px)] block self-start"><span className="block">DARK</span></span>
      <span className="hero-word hero-word-r mt-[min(66vw,31svh)] -mr-[calc(0.01em-2px)] block self-end md:mt-0 md:self-start"><span className="block">SIDE</span></span>
    </div>
  );
}
