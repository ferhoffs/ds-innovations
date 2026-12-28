import type { Metadata } from "next";
import { Hours } from "@/components/Hours";
import { Page } from "@/components/Page";
import { PageHero } from "@/components/PageHero";
import { QuoteForm } from "@/components/QuoteForm";
import { site } from "@/content";

export const metadata: Metadata = { title: "Contact", description: "Call, visit or send a build request to Dark Side Innovations in Dallas, Texas." };

export default function Contact() {
  const c = site.contact;
  return (
    <Page>
      <PageHero title="Contact" lead="Tell us about the car. We will take it from there." />
      <section className="gutter grid gap-20 py-20 md:grid-cols-12 md:py-28">
        <div className="md:col-span-7">
          <h2 className="display mb-10 text-[clamp(2rem,3.6vw,3.6rem)]">Start a build</h2>
          <QuoteForm />
        </div>
        <div className="md:col-span-4 md:col-start-9">
          <h2 className="display mb-8 text-[clamp(2rem,3.6vw,3.6rem)]">Visit</h2>
          <address className="mb-10 flex flex-col items-start gap-1 text-lg not-italic">
            <a href={c.phoneHref} className="link">{c.phone}</a>
            <a href={`mailto:${c.email}`} className="link break-all">{c.email}</a>
            <span className="py-1 text-ash">{c.street}, {site.city} {site.zip}</span>
            <a href={site.directions} target="_blank" rel="noreferrer" className="link link-on font-semibold">Get directions</a>
          </address>
          <Hours />
        </div>
      </section>
    </Page>
  );
}
