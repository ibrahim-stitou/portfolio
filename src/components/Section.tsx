import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

interface SectionProps {
  id: string;
  title: string;
  /** Small label above the title. */
  kicker?: string;
  intro?: string;
  /** Shown opposite the title (a link to the matching scene of the film). */
  aside?: ReactNode;
  children: ReactNode;
}

/** Shared section shell: dashed rule on top, serif heading, optional intro. */
export function Section({ id, title, kicker, intro, aside, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="rule px-6 py-16 sm:px-12 sm:py-20">
      <Reveal>
        {kicker && (
          <p className="mb-3 flex items-center gap-2 text-xs text-subtle">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {kicker}
          </p>
        )}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h2 id={`${id}-title`} data-code={`DWG · ${id.toUpperCase()}`} className="font-display text-4xl sm:text-[2.6rem]">
            {title}
          </h2>
          {aside}
        </div>
        {intro && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{intro}</p>}
      </Reveal>
      <div className="mt-9">{children}</div>
    </section>
  );
}

/** Small bordered chip, used for technologies and tags. */
export function Badge({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[13px] ${
        accent ? "border-accent/25 bg-accent-soft text-accent" : "border-border bg-surface-2 text-fg/85"
      }`}
    >
      {children}
    </span>
  );
}

/** Tiny uppercase label above a group of items. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[11px] font-medium uppercase tracking-[0.14em] text-subtle ${className}`}>{children}</p>
  );
}

/** Rounded card surface shared by experience, projects and stat blocks. */
export const card = "spot rounded-[22px] border border-border bg-surface";
