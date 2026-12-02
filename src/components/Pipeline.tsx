import type { CSSProperties } from "react";
import type { Dictionary } from "@/content/types";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/** "How I ship": the DevSecOps chain as an animated pipeline (horizontal from md, vertical below). */
export function Pipeline({ dict }: { dict: Dictionary }) {
  const { pipeline } = dict;
  return (
    <Section id="pipeline" title={pipeline.title} intro={pipeline.intro}>
      <Reveal>
        <div className="pipe relative">
          <div aria-hidden="true" className="pipe-track">
            <span className="pipe-packet" />
          </div>
          <ol className="grid auto-rows-fr md:grid-cols-6 md:auto-rows-auto">
            {pipeline.steps.map((step, i) => (
              <li key={step.name} style={{ "--i": i } as CSSProperties} className="relative pb-7 ps-8 md:pe-3 md:ps-0 md:pt-8">
                <span aria-hidden="true" className="pipe-node" />
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-subtle tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="pipe-name font-display mt-1 text-[1.7rem]">{step.name}</h3>
                <p className="mt-1 text-[13px] leading-snug text-muted">{step.desc}</p>
                <ul className="mt-3 flex flex-wrap gap-1" aria-label="Tools">
                  {step.tools.map((t) => (
                    <li key={t} className="rounded-md border border-border bg-surface-2 px-1.5 py-0.5 text-[11px] text-fg/80">
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-2 flex items-center gap-2 text-xs text-subtle">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400" />
          {pipeline.caption}
        </p>
      </Reveal>
    </Section>
  );
}
