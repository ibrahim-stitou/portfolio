import { ArrowRight, Download, Mail, MapPin } from "lucide-react";
import { site } from "@/content/site";
import type { Dictionary } from "@/content/types";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { GitPulse } from "./GitPulse";
import { LocalTime } from "./LocalTime";
import { TerminalButton } from "./Terminal";

const socialClass =
  "grid size-10 place-items-center rounded-xl border border-border bg-surface-2 text-muted transition-colors hover:border-fg/30 hover:text-fg";

export function Hero({ dict }: { dict: Dictionary }) {
  const { hero, about } = dict;
  return (
    <section id="top" className="spot spot-plain relative px-6 pb-16 pt-32 sm:px-12 sm:pb-20 sm:pt-40">
      <div aria-hidden="true" className="hero-dots" />
      <div className="relative grid items-center gap-10 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="hero-in inline-flex items-center gap-2 text-[13px] text-subtle">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
            </span>
            {hero.availability}
          </p>

          <h1 className="font-display mt-4 text-[3.4rem] sm:text-7xl">
            <span className="sr-only">{site.name}</span>
            <AnimatedName name={site.name} />
          </h1>
          <p className="hero-in mt-2 text-[15px] text-subtle" style={{ animationDelay: "380ms" }}>
            {hero.roles.join(" · ")}
          </p>

          <div className="hero-in" style={{ animationDelay: "120ms" }}>
            <p className="mt-6 max-w-xl text-[17px] leading-[1.7] text-muted">{hero.pitch}</p>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-subtle">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              {hero.location}
              <LocalTime locale={dict.locale} label={dict.ui.localTime} />
            </p>
          </div>
        </div>

        <div className="hero-in order-first sm:order-none" style={{ animationDelay: "90ms" }}>
          <img
            src="/portrait.webp"
            srcSet="/portrait-sm.webp 280w, /portrait.webp 560w"
            sizes="(min-width: 640px) 176px, 112px"
            alt={about.photoAlt}
            width={560}
            height={560}
            fetchPriority="high"
            className="size-28 rounded-[22px] border border-border object-cover shadow-2xl shadow-black/30 sm:size-44"
          />
        </div>
      </div>

      <div className="hero-in relative" style={{ animationDelay: "180ms" }}>
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={socialClass}>
            <LinkedInIcon className="size-[18px] text-[#0a66c2] dark:text-[#4a9ae0]" />
          </a>
          <a href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={socialClass}>
            <GitHubIcon className="size-[18px]" />
          </a>
          <a href={`mailto:${site.email}`} aria-label="E-mail" className={socialClass}>
            <Mail className="size-[18px] text-rose-500 dark:text-rose-400" />
          </a>
          <span aria-hidden="true" className="mx-2 h-6 w-px bg-border" />
          <a
            href={hero.cvHref}
            download
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-fg px-4 text-sm font-medium text-bg transition-opacity hover:opacity-85"
          >
            <Download className="size-4" aria-hidden="true" />
            {hero.cv}
          </a>
          <a
            href="#contact"
            className="group inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-surface-2 px-4 text-sm font-medium transition-colors hover:border-fg/30"
          >
            {hero.contact}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <a
            href={hero.cvAltHref}
            download
            className="text-xs text-subtle underline decoration-border underline-offset-4 hover:text-fg"
          >
            {hero.cvAlt} (PDF)
          </a>
          <GitPulse locale={dict.locale} label={dict.ui.lastPush} />
          <TerminalButton label={dict.locale === "fr" ? "ouvrir le terminal" : "open the terminal"} />
        </div>
      </div>
    </section>
  );
}

/** Name revealed letter by letter; the last word is set in italic. Decorative: the h1 carries an sr-only copy. */
function AnimatedName({ name }: { name: string }) {
  const words = name.split(" ");
  let n = 0;
  return (
    <span aria-hidden="true">
      {words.map((word, w) => (
        <span key={word} className={w === words.length - 1 ? "italic" : undefined}>
          {w > 0 && " "}
          <span className="inline-block whitespace-nowrap">
            {[...word].map((ch, i) => (
              <span key={i} className="char" style={{ animationDelay: `${120 + n++ * 35}ms` }}>
                {ch}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
