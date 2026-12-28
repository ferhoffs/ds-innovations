import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Page } from "@/components/Page";
import { RubTitle } from "@/components/RubTitle";
import { PageHero } from "@/components/PageHero";
import { Parallax } from "@/components/Parallax";
import { moreServices, process, services } from "@/content";

export const metadata: Metadata = { title: "Services", description: "Car audio, custom interiors, wheels, video, remote start, LED lighting, window tint, vinyl wrap and more in Dallas, Texas." };

export default function Services() {
  return (
    <Page>
      <PageHero title="Services" lead="Sound, surfaces and stance. Book one, or let us plan the whole car." />
      {services.map((s, i) => (
        <section key={s.id} id={s.id} className="gutter grid scroll-mt-20 items-center gap-10 py-20 md:grid-cols-12 md:gap-16 md:py-32">
          <Parallax src={s.image.src} alt={s.image.alt} ratio={s.id === "wheels" ? "1/1" : "4/5"} sizes="(min-width:768px) 42vw, 92vw" className={i % 2 ? "md:order-2 md:col-span-6 md:mr-[calc(-1*clamp(1.25rem,4vw,4.5rem))]" : "md:col-span-5"} />
          <div className={i % 2 ? "md:col-span-6" : "md:col-span-7"}>
            <RubTitle className="display outlined -m-1 w-fit p-1 text-[clamp(3rem,8.4vw,8.6rem)]">{s.name}</RubTitle>
            <p className="mt-6 max-w-[28ch] text-2xl leading-snug">{s.line}</p>
            <p className="mt-5 max-w-[56ch] text-lg text-ash">{s.body}</p>
            <ul className="mt-9 grid gap-x-10 min-[1360px]:grid-cols-2">
              {s.items.map((t) => <li key={t} className="dot border-b border-[#463c38] py-3 text-lg">{t}</li>)}
            </ul>
          </div>
        </section>
      ))}
      <Parallax src="/images/sub-exploded.webp" alt="Subwoofer pulled apart to show its cone, surround, basket and motor" ratio="16/9" sizes="100vw" />
      <section aria-labelledby="more" className="gutter py-20 md:py-32">
        <h2 id="more" className="display mb-10 text-[clamp(2.4rem,5.4vw,5.6rem)] md:mb-16">And the rest of the car.</h2>
        <ul className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
          {moreServices.map((s, i) => {
            const wide = i === 0 || i === 9;
            return (
              <li key={s.id} id={s.id} className={`svc-card scroll-mt-28 ${wide ? "lg:col-span-2" : ""}`}>
                <Link href="/contact" className="group relative block h-80 overflow-hidden rounded-[5px] bg-coal lg:h-[25rem]">
                  <Image src={s.image.src} alt={s.image.alt} fill quality={85} style={{ objectPosition: s.image.pos }} sizes={`(min-width:1024px) ${wide ? 48 : 36}vw, (min-width:640px) 48vw, 94vw`} className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-106" />
                  <span className="cap pt-24!">
                    <span className="block text-[1.45rem] leading-tight font-bold transition-colors duration-300 group-hover:text-ember">{s.name}</span>
                    <span className="mt-1.5 block text-[#d8ccc6]">{s.line}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="relative overflow-hidden bg-[radial-gradient(110%_130%_at_0%_100%,#ffab36_0%,#ff5510_24%,#c81f00_46%,#360700_74%,#1d1c1c_100%)]">
        <div className="gutter py-24 md:py-36">
          <h2 className="display text-[clamp(2.4rem,5.4vw,5.6rem)]">How a build goes.</h2>
          <ol className="mt-14 grid gap-10 md:mt-24 md:grid-cols-4 md:gap-8">
            {process.map((p, i) => (
              <li key={p.title} style={{ marginTop: `calc(var(--stair, 0) * ${3 - i} * 2.6rem)` }} className="md:[--stair:1]">
                <h3 className="display text-4xl"><span className="mr-3 tabular-nums">{i + 1}</span>{p.title}</h3>
                <p className="mt-4 max-w-[34ch] text-lg">{p.text}</p>
              </li>
            ))}
          </ol>
          <Link href="/contact" className="btn btn-dark mt-16">Start with a talk</Link>
        </div>
      </section>
    </Page>
  );
}
