import Link from "next/link";
import { nav, site } from "@/content";
import { LightBars } from "./LightBars";
import { Logo } from "./Logo";

const socials = [
  { name: "Instagram", href: site.instagram, icon: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><path d="M17.3 6.7h.01" strokeLinecap="round" strokeWidth="2.6" /></> },
  { name: "Facebook", href: site.facebook, icon: <path d="M13.5 21v-8h3l.5-3.6h-3.500V7.200c0-1.100.500-1.700 1.800-1.700H17V2.700c-.500-.100-1.400-.200-2.300-.200-2.800 0-4.500 1.600-4.500 4.400v2.500H7.300V13h2.900v8z" fill="currentColor" stroke="none" /> },
];

export function Footer() {
  const c = site.contact;
  return (
    <footer className="relative overflow-hidden bg-[#0f0d0d]">
      <div className="gutter relative z-10 grid gap-10 pt-16 md:gap-14 pb-[27vw] md:grid-cols-[1.6fr_1fr_1fr] md:pt-28 md:pb-[13vw]">
        <div>
          <p className="display -mt-[0.06em] text-[calc((100vw-2*clamp(1.25rem,4vw,4.5rem))*0.129)] whitespace-nowrap md:text-[clamp(2.4rem,5.4vw,5.6rem)]">Bring us <br className="max-md:hidden" />your car.</p>
          <div className="mt-7 flex items-stretch gap-5 md:mt-10 md:gap-6">
            <Logo className="h-23 w-auto shrink-0 text-bone" />
            <div className="flex grow flex-col items-stretch justify-between md:grow-0 md:items-start">
              <Link href="/contact" className="btn btn-hot max-md:min-h-14 max-md:justify-center max-md:text-lg">Start a build</Link>
              <p className="text-sm text-[#c9c0bc]">© {site.name}</p>
            </div>
          </div>
        </div>
        <nav aria-label="Footer" className="flex justify-between text-lg md:flex-col md:items-start md:justify-start md:gap-1">
          {nav.map((n) => <Link key={n.href} href={n.href} className="link">{n.label}</Link>)}
        </nav>
        <div className="flex flex-col items-start gap-1 text-lg">
          <a className="link" href={c.phoneHref}>{c.phone}</a>
          <a className="link text-amber max-md:text-[min(1.125rem,5.2vw)]" href={`mailto:${c.email}`}>{c.email}</a>
          <a className="link" href={site.directions} target="_blank" rel="noreferrer">{c.street}<br />{site.city} {site.zip}</a>
          <ul aria-label="Social media" className="mt-4 -ml-2.5 flex">
            {socials.map((s) => {
              const icon = <svg viewBox="0 0 24 24" className="w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{s.icon}</svg>;
              const box = "grid h-11 w-11 place-items-center";
              return (
                <li key={s.name}>
                  {s.href
                    ? <a className={`${box} transition-colors duration-300 hover:text-ember`} href={s.href} target="_blank" rel="noreferrer" aria-label={s.name}>{icon}</a>
                    : <span className={box} role="img" aria-label={s.name}>{icon}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[27vw] md:h-[14vw]"><LightBars count={44} shape="valley" /></div>
    </footer>
  );
}
