"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { autoBass, bass, startBass, stopBass, subscribe, toggleBass } from "@/lib/bass";
import { onReveal } from "@/lib/intro";

const usePlaying = () => useSyncExternalStore(subscribe, () => bass.playing, () => false);

function Bars({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
      {[0.5, 1, 0.65, 0.85].map((h, i) => (
        <span key={i} className="w-[3px] origin-bottom bg-current" style={{ height: `${h * 100}%`, animation: on ? `eq .42s ${i * 0.09}s infinite alternate ease-in-out` : undefined }} />
      ))}
    </span>
  );
}

export function BassButton() {
  const on = usePlaying();
  useEffect(() => {
    let cancel = () => {};
    const off = onReveal(() => { cancel = autoBass(); });
    let resume = false;
    const tab = () => {
      if (document.hidden) {
        resume = bass.playing;
        stopBass();
      } else if (resume) void startBass();
    };
    document.addEventListener("visibilitychange", tab);
    return () => {
      off();
      cancel();
      document.removeEventListener("visibilitychange", tab);
      stopBass();
    };
  }, []);
  return (
    <button type="button" data-bass aria-label={on ? "Stop the bass" : "Play the bass"} title={on ? "Sound on" : "Sound off"} onClick={toggleBass} className="btn btn-dark w-13 justify-center px-0!">
      <Bars on={on} />
    </button>
  );
}

/** Keeps a way to stop the sound on screen once the hero button has scrolled away. */
export function BassDock() {
  const on = usePlaying();
  const [past, setPast] = useState(false);
  useEffect(() => {
    const f = () => setPast(window.scrollY > window.innerHeight * 0.3);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  if (!on || !past) return null;
  return (
    <button type="button" data-bass aria-label="Stop the bass" onClick={toggleBass} className="btn btn-dark fixed right-4 bottom-4 z-50 h-12 min-h-0 w-12 justify-center p-0!">
      <Bars on />
    </button>
  );
}
