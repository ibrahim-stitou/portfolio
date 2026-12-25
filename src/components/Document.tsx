import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { FILM, filmSrc } from "@/content/film";
import { site } from "@/content/site";
import type { Dictionary } from "@/content/types";
import { CommandPalette } from "./CommandPalette";
import { Architecture } from "./Architecture";
import { Cinema } from "./Cinema";
import { Contact } from "./Contact";
import { Effects } from "./Effects";
import { Evolution } from "./Evolution";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Pipeline } from "./Pipeline";
import { Projects } from "./Projects";
import { Terminal } from "./Terminal";
import { About, Education, Experience, Skills } from "./sections";
import "../app/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const paths = { fr: "/", en: "/en/" } as const;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
  ],
  width: "device-width",
  initialScale: 1,
};

export function buildMetadata(dict: Dictionary): Metadata {
  return {
    metadataBase: new URL(site.url),
    title: dict.meta.title,
    description: dict.meta.description,
    authors: [{ name: site.name, url: site.url }],
    alternates: {
      canonical: paths[dict.locale],
      languages: { fr: paths.fr, en: paths.en, "x-default": paths.fr },
    },
    openGraph: {
      type: "profile",
      url: paths[dict.locale],
      siteName: site.name,
      title: dict.meta.title,
      description: dict.meta.description,
      locale: dict.locale === "fr" ? "fr_FR" : "en_US",
      alternateLocale: dict.locale === "fr" ? "en_US" : "fr_FR",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: dict.meta.ogAlt }],
      firstName: "Ibrahim",
      lastName: "Stitou",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: ["/og.png"],
    },
    icons: { icon: "/favicon.svg" },
  };
}

/** Dark by default; honours a saved choice. Runs before paint to avoid a theme flash. */
const themeScript = `document.documentElement.classList.add("js");try{var t=localStorage.getItem("theme");document.documentElement.classList.toggle("dark",t!=="light")}catch(e){}`;

export function RootShell({ dict, children }: { dict: Dictionary; children: ReactNode }) {
  return (
    <html lang={dict.locale} className={`dark ${inter.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

export function Portfolio({ dict }: { dict: Dictionary }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: site.url,
    email: `mailto:${site.email}`,
    jobTitle: dict.hero.roles[0],
    address: { "@type": "PostalAddress", addressLocality: "Tanger", addressCountry: "MA" },
    alumniOf: dict.education.degrees.map((d) => ({ "@type": "EducationalOrganization", name: d.school })),
    sameAs: [site.github, site.linkedin],
    knowsAbout: ["Java", "Spring Boot", "Angular", "Python", "AWS", "Terraform", "Kubernetes", "LLM", "RAG"],
    subjectOf: {
      "@type": "VideoObject",
      name: `${site.name} · ${dict.film.title}`,
      description: dict.film.description,
      thumbnailUrl: `${site.url}/film/poster-${dict.locale}.jpg`,
      contentUrl: site.url + filmSrc(dict.locale),
      uploadDate: FILM.uploaded,
      duration: "PT1M31S",
      inLanguage: dict.locale,
    },
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
      >
        {dict.ui.skipToContent}
      </a>
      <Header dict={{ locale: dict.locale, nav: dict.nav, ui: dict.ui }} />
      <main id="main" className="rails mx-auto max-w-[56rem]">
        <div aria-hidden="true" className="signal" />
        <div aria-hidden="true" className="bp-only bp-dim">
          <span>896 PX</span>
        </div>
        <Hero dict={dict} />
        <About dict={dict} />
        <Skills dict={dict} />
        <Pipeline dict={dict} />
        <Experience dict={dict} />
        <Projects dict={dict} />
        <Architecture dict={dict} />
        <Evolution dict={dict} />
        <Education dict={dict} />
        <Contact dict={dict} />
      </main>
      <CommandPalette
        dict={{
          locale: dict.locale,
          nav: dict.nav,
          ui: dict.ui,
          hero: dict.hero,
          film: dict.film,
          pipeline: dict.pipeline,
          architecture: dict.architecture,
          evolution: dict.evolution,
        }}
      />
      <Terminal dict={dict} />
      <Cinema dict={{ locale: dict.locale, film: dict.film }} />
      <TitleBlock dict={dict} />
      <Effects />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

/** Engineering-drawing title block, only visible in blueprint mode. */
function TitleBlock({ dict }: { dict: Dictionary }) {
  const rows: [string, string][] = [
    ["DRAWING", "PORTFOLIO"],
    ["AUTHOR", site.name.toUpperCase()],
    ["SCALE", "1:1"],
    ["REV.", "C"],
  ];
  return (
    <aside
      aria-hidden="true"
      className="bp-only fixed bottom-6 start-6 z-30 w-60 border border-border bg-bg/90 text-[10px] tracking-[0.14em] text-muted backdrop-blur"
    >
      {rows.map(([k, v]) => (
        <p key={k} className="flex justify-between border-b border-border px-3 py-1.5">
          <span className="text-subtle">{k}</span>
          <span className="text-fg">{v}</span>
        </p>
      ))}
      <p className="px-3 py-1.5 text-subtle">
        <kbd className="me-1.5 rounded border border-border px-1 text-fg">B</kbd>
        {dict.ui.blueprint}
      </p>
    </aside>
  );
}
