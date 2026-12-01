import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

interface SectionProps {
  id: string;
  index: string;
  title: string;
  intro?: string;
  children: ReactNode;
}

/** Shared section shell: numbered mono heading, optional intro, consistent spacing. */
export function Section({ id, index, title, intro, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
      <Reveal>
        <p className="font-mono text-sm text-accent">
          <span aria-hidden="true">{index}. </span>
          {`// ${id}`}
        </p>
        <h2 id={`${id}-title`} className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
        {intro && <p className="mt-3 max-w-2xl text-muted">{intro}</p>}
      </Reveal>
      <div className="mt-10">{children}</div>
    </section>
  );
}

export function Badge({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={
        accent
          ? "inline-flex items-center rounded-md border border-accent/30 bg-accent-soft px-2.5 py-1 font-mono text-xs text-accent"
          : "inline-flex items-center rounded-md border border-border bg-surface-2 px-2.5 py-1 font-mono text-xs text-fg/85"
      }
    >
      {children}
    </span>
  );
}
