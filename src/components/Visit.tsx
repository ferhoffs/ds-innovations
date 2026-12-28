import { site } from "@/content";
import { Hours } from "./Hours";
import { TexasMap } from "./TexasMap";

export function Visit() {
  const c = site.contact;
  return (
    <section className="gutter grid items-center gap-14 py-28 md:grid-cols-2 md:gap-20 md:py-40" aria-labelledby="visit">
      <div className="mx-auto w-full max-w-[40rem]"><TexasMap /></div>
      <div>
        <h2 id="visit" className="display text-[clamp(2.4rem,5vw,5.2rem)]">Come hear it in person.</h2>
        <address className="mt-6 text-lg text-ash not-italic">{c.street}, {site.city} {site.zip}</address>
        <div className="mt-10"><Hours /></div>
        <div className="mt-9 flex flex-wrap items-center gap-3 max-md:grid min-[360px]:max-md:grid-cols-2 max-md:gap-2.5 max-md:[&_.btn]:justify-center max-md:[&_.btn]:px-2! min-[360px]:max-md:[&_.btn]:text-[min(1rem,3.9vw)]!">
          <a href={c.phoneHref} className="btn btn-hot">Call {c.phone}</a>
          <a href={site.directions} target="_blank" rel="noreferrer" className="btn btn-dark">Get directions</a>
        </div>
      </div>
    </section>
  );
}
