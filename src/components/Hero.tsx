import { ArrowRight, Download, MapPin } from "lucide-react";
import { site } from "@/content/site";
import type { Dictionary } from "@/content/types";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { Reveal } from "./Reveal";
import { Typewriter } from "./Typewriter";

export function Hero({ dict }: { dict: Dictionary }) {
  const { hero } = dict;
  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid min-h-[92svh] max-w-6xl items-center gap-12 px-5 pb-16 pt-28 sm:px-8 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <div className="hero-in">
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              {hero.availability}
            </p>
          </div>

          <div className="hero-in" style={{ animationDelay: "50ms" }}>
            <div className="mt-8 flex items-center gap-3">
              <img
                src="/portrait-sm.webp"
                alt=""
                width={48}
                height={48}
                fetchPriority="high"
                className="size-12 rounded-full border-2 border-accent/60 object-cover"
              />
              <p className="font-mono text-sm text-muted">{hero.greeting}</p>
            </div>
            <h1 className="mt-2 text-5xl font-bold tracking-tight sm:text-7xl">{site.name}</h1>
            <p className="mt-4 min-h-[2.25rem] font-mono text-xl text-accent sm:text-2xl">
              <span className="text-muted" aria-hidden="true">
                {"> "}
              </span>
              <Typewriter phrases={hero.roles} />
            </p>
          </div>

          <div className="hero-in" style={{ animationDelay: "100ms" }}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{hero.pitch}</p>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
              <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
              {hero.location}
            </p>
          </div>

          <div className="hero-in" style={{ animationDelay: "150ms" }}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href={hero.cvHref}
                download
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-[0_0_0_0_var(--accent)] transition hover:shadow-[0_0_24px_-4px_var(--accent)]"
              >
                <Download className="size-4" aria-hidden="true" />
                {hero.cv}
              </a>
              <a
                href="#contact"
                className="group inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-3 text-sm font-semibold transition-colors hover:border-accent"
              >
                {hero.contact}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <div className="flex items-center gap-1">
                <a
                  href={site.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="grid size-11 place-items-center rounded-lg text-muted transition-colors hover:text-accent"
                >
                  <GitHubIcon className="size-5" />
                </a>
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="grid size-11 place-items-center rounded-lg text-muted transition-colors hover:text-accent"
                >
                  <LinkedInIcon className="size-5" />
                </a>
              </div>
            </div>
            <a
              href={hero.cvAltHref}
              download
              className="mt-3 inline-block text-xs text-muted underline decoration-border underline-offset-4 hover:text-accent"
            >
              {hero.cvAlt} (PDF)
            </a>
          </div>
        </div>
        <Reveal delay={0.2} className="hidden lg:block">
          <Terminal dict={dict} />
        </Reveal>
      </div>
    </section>
  );
}

function Terminal({ dict }: { dict: Dictionary }) {
  const fr = dict.locale === "fr";
  const lines: [string, string][] = [
    ["role", fr ? '"Full Stack & DevOps"' : '"Full Stack & DevOps"'],
    ["school", '"ENSI Tanger · Data & IA"'],
    ["experience", fr ? '"21 mois @ TARMIZ"' : '"21 months @ TARMIZ"'],
    ["stack", '["Java", "Spring", "Angular", "Python"]'],
    ["cloud", '["AWS", "Terraform", "Docker", "K8s"]'],
    ["ai", '["LLM agents", "RAG", "OCR"]'],
    ["internship", fr ? '"PFE · fév. 2027"' : '"Final-year · Feb. 2027"'],
  ];
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-2xl shadow-black/20"
    >
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
        <span className="ms-3 font-mono text-xs text-muted">profile.json</span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-7">
        <span className="text-muted">$ </span>cat profile.json{"\n"}
        {"{"}
        {lines.map(([k, v], i) => (
          <span key={k}>
            {"\n  "}
            <span className="text-accent">&quot;{k}&quot;</span>: <span className="text-fg/80">{v}</span>
            {i < lines.length - 1 ? "," : ""}
          </span>
        ))}
        {"\n}"}
      </pre>
    </div>
  );
}
