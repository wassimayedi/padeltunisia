import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL, SITE_NAME } from "@/lib/site";
import { Link, useRouterState } from "@tanstack/react-router";
import { Mail, Menu, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";

import { AccountButton } from "@/components/login-button";

const nav = [
  { to: "/clubs", label: "Clubs" },
  { to: "/terrains", label: "Terrains" },
  { to: "/matchs", label: "Matchs" },
  { to: "/joueurs", label: "Joueurs" },
  { to: "/articles", label: "Actualités" },
  { to: "/evenements", label: "Événements" },
  { to: "/guide", label: "Guide" },
] as const;

/**
 * "PadelTunisia" wordmark. `light`: white/lime letters, for the header over the home page's hero
 * photo. The ball drops in on load and lifts on hover; the letters are revealed after (styles.css).
 */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-2">
      {/* The ball alone (favicon art), so it drops and lifts around its own centre. */}
      <img src="/logo.webp" alt="" aria-hidden="true" width={24} height={24} className="logo-ball h-6 w-6" style={{ transformOrigin: "center" }} />
      <span className={`logo-letters font-display text-xl font-extrabold leading-none tracking-tight ${light ? "text-white" : "text-navy"}`}>
        Padel <span className={light ? "text-lime" : "text-court"}>Tunisia</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHome = useRouterState({ select: (s) => s.location.pathname === "/" });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // On the home page the header overlays the hero (pulled over it by -mb-16) and stays transparent
  // until the page scrolls or the mobile menu opens.
  const overHero = isHome && !scrolled && !open;
  return (
    <header className={`sticky top-0 z-50 transition-colors duration-300 ${isHome ? "-mb-16" : ""} ${overHero ? "border-b border-transparent bg-transparent" : "border-b bg-background/80 backdrop-blur-lg"}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo light={overHero} />
        {/* Short labels: the 7 links fit on one line from lg (1024px); below, the menu button. */}
        <nav className="hidden gap-1 lg:flex" aria-label="Navigation principale">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${overHero ? "text-white/85 hover:text-white" : "text-muted-foreground hover:text-foreground"}`} activeProps={{ className: overHero ? "bg-white/15 text-white" : "bg-secondary text-foreground" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <AccountButton light={overHero} />
          <button className={`grid h-10 w-10 place-items-center rounded-full lg:hidden ${overHero ? "bg-white/15 text-white" : "bg-secondary"}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="animate-in slide-in-from-top-2 fade-in border-t px-4 pb-4 lg:hidden" aria-label="Navigation mobile">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block border-b py-4 font-display text-2xl font-bold">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-navy text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="flex items-center gap-2 font-display text-xl font-extrabold">
            <img src="/logo.webp" alt="" aria-hidden="true" width={24} height={24} loading="lazy" className="h-6 w-6" />
            <span>Padel<span className="text-lime">Tunisia</span></span>
          </p>
          <p className="mt-3 text-sm text-primary-foreground/70">Trouvez votre terrain, votre match et vos partenaires de padel en Tunisie : terrains libres, matchs ouverts et joueurs de votre niveau.</p>
        </div>
        <nav aria-label="Pied de page" className="grid content-start gap-2 text-sm">
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-lime">Explorer</p>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="text-primary-foreground/80 hover:text-lime">{n.label}</Link>
          ))}
        </nav>
        <nav aria-label="Informations" className="grid content-start gap-2 text-sm">
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-lime">Informations</p>
          <Link to="/contact" className="text-primary-foreground/80 hover:text-lime">Contact</Link>
          <Link to="/mentions-legales" className="text-primary-foreground/80 hover:text-lime">Mentions légales</Link>
          <Link to="/confidentialite" className="text-primary-foreground/80 hover:text-lime">Confidentialité</Link>
        </nav>
        <div className="grid content-start gap-2 text-sm">
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-lime">Contact</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-2 text-primary-foreground/80 hover:text-lime"><Mail className="h-4 w-4" />{CONTACT_EMAIL}</a>
          <a href={`tel:${CONTACT_PHONE_TEL}`} className="flex items-center gap-2 text-primary-foreground/80 hover:text-lime"><Phone className="h-4 w-4" />{CONTACT_PHONE}</a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-primary-foreground/60">© {new Date().getFullYear()} {SITE_NAME}. Les logos et visuels restent la propriété de leurs titulaires.</p>
      </div>
    </footer>
  );
}

export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="court-lines relative overflow-hidden bg-court text-court-foreground">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-lime">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">{title}</h1>
        <p className="mt-4 max-w-xl text-court-foreground/80">{intro}</p>
      </div>
    </section>
  );
}
