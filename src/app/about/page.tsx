import type { Metadata } from "next";
import { Clip } from "@/components/Clip";
import { Page } from "@/components/Page";
import { PageHero } from "@/components/PageHero";
import { Parallax } from "@/components/Parallax";
import { Visit } from "@/components/Visit";

export const metadata: Metadata = { title: "About", description: "Dark Side Innovations is a Dallas, Texas shop for high end audio, custom interiors and custom wheels." };

const beliefs = [
  { t: "Hide the work", d: "Good installs disappear. You should see the result, never the wiring that got it there." },
  { t: "Measure, then cut", d: "Enclosures, offsets and patterns are checked against your car, because no two trims are the same." },
  { t: "Say the number", d: "You get parts, labor and timing in writing before we start. If something changes, you hear it first." },
];

export default function About() {
  return (
    <Page>
      <PageHero title="About" lead="A Dallas shop that treats sound, surfaces and stance as one job." />
      <section className="gutter grid gap-12 py-20 md:grid-cols-12 md:gap-10 md:py-36">
        <Clip src="/video/interior.mp4" poster="/video/interior.webp" label="Close views of a car interior in red leather and carbon" ratio="5/8" className="md:col-span-4" />
        <div className="self-end md:col-span-7 md:col-start-6">
          <h2 className="display text-[clamp(2.2rem,4.8vw,5rem)]">Most of what we do is hard to see. You notice it anyway.</h2>
          <div className="mt-8 max-w-[58ch] space-y-5 text-lg text-ash">
            <p>Dark Side Innovations started with a simple idea: a car should sound, feel and look like it belongs to one person. So we put audio, upholstery and wheels under one roof.</p>
            <p>That means the person building your sub enclosure talks to the person stitching the panel around it. Colors match. Lights line up. Nothing rattles.</p>
          </div>
        </div>
      </section>
      <Parallax src="/images/sign-wheel.webp" alt="Custom wheel in front of a neon Dark Side logo" ratio="16/9" sizes="100vw" className="mix-blend-lighten" />
      <section className="gutter py-24 md:py-40">
        <h2 className="display text-[clamp(2.2rem,4.8vw,5rem)]">House rules.</h2>
        <dl className="mt-12 md:mt-20">
          {beliefs.map((b) => (
            <div key={b.t} className="group grid gap-3 border-t border-[#463c38] py-8 md:grid-cols-2 md:items-baseline md:py-10">
              <dt className="display text-[clamp(1.9rem,3.6vw,3.6rem)] transition-[color,translate] duration-500 ease-out-expo group-hover:translate-x-4 group-hover:text-ember">{b.t}</dt>
              <dd className="max-w-[46ch] text-lg text-ash">{b.d}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Visit />
    </Page>
  );
}
