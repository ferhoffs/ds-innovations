"use client";
import { useEffect, useState } from "react";
import { hours } from "@/content";

const fmt = (h: number) => `${h % 12 || 12}${Number.isInteger(h) ? "" : ":30"} ${h < 12 ? "AM" : "PM"}`;

/** Day and time in Dallas, whatever the visitor's own timezone. */
function dallasNow() {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const get = (t: string) => p.find((x) => x.type === t)!.value;
  return { day: hours.findIndex((h) => h.day === get("weekday")), time: Number(get("hour")) + Number(get("minute")) / 60 };
}
function status({ day, time }: { day: number; time: number }) {
  const t = hours[day];
  if (t.open !== null && time >= t.open && time < t.close!) return { open: true, text: `Open now, until ${fmt(t.close!)}` };
  for (let i = 0; i < 8; i++) {
    const h = hours[(day + i) % 7];
    if (h.open === null || (i === 0 && time >= h.open)) continue;
    return { open: false, text: `Closed now, opens ${i === 0 ? "today" : i === 1 ? "tomorrow" : h.day} at ${fmt(h.open)}` };
  }
  return { open: false, text: "Closed now" };
}

/** Monday first, with neighbouring days that share the same hours joined into one row. */
const rows = [1, 2, 3, 4, 5, 6, 0].reduce<number[][]>((out, d) => {
  const last = out.at(-1);
  if (last && hours[last[0]].open === hours[d].open && hours[last[0]].close === hours[d].close) last.push(d);
  else out.push([d]);
  return out;
}, []);

export function Hours() {
  const [now, setNow] = useState<{ day: number; time: number } | null>(null);
  useEffect(() => {
    const f = () => setNow(dallasNow());
    f();
    const id = setInterval(f, 30000);
    return () => clearInterval(id);
  }, []);
  const s = now && status(now);
  return (
    <div>
      <p className="flex min-h-8 flex-wrap items-center gap-3 text-xl font-semibold">
        {s && <><span aria-hidden="true" className={`h-2.5 w-2.5 ${s.open ? "bg-gold shadow-[0_0_14px_#ff8a1f]" : "bg-[#6d5d56]"}`} />{s.text}</>}
      </p>
      <dl className="mt-5">
        {rows.map((days) => {
          const h = hours[days[0]];
          const today = !!now && days.includes(now.day);
          return (
            <div key={h.day} className={`flex justify-between gap-6 border-b border-[#463c38] py-2.5 ${today ? "font-semibold text-amber" : "text-[#d8ccc6]"}`}>
              <dt>{h.day}{days.length > 1 && ` ${days.length > 2 ? "–" : "&"} ${hours[days.at(-1)!].day}`}{today && <span className="sr-only"> (includes today)</span>}</dt>
              <dd className="tabular-nums">{h.open === null ? "Closed" : `${fmt(h.open)} to ${fmt(h.close!)}`}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
