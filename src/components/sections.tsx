import {
  BrainCircuit,
  Cloud,
  Database,
  LayoutTemplate,
  type LucideIcon,
  Server,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { Dictionary, SkillGroup } from "@/content/types";
import { Reveal } from "./Reveal";
import { Badge, card, Eyebrow, Section } from "./Section";

const skillIcons: Record<SkillGroup["id"], { icon: LucideIcon; color: string }> = {
  backend: { icon: Server, color: "text-orange-400" },
  frontend: { icon: LayoutTemplate, color: "text-sky-400" },
  data: { icon: Database, color: "text-emerald-400" },
  ai: { icon: BrainCircuit, color: "text-violet-400" },
  devops: { icon: Cloud, color: "text-blue-400" },
  security: { icon: ShieldCheck, color: "text-rose-400" },
  tools: { icon: Wrench, color: "text-amber-400" },
};

export function About({ dict }: { dict: Dictionary }) {
  const { about } = dict;
  return (
    <Section id="about" title={about.title}>
      <Reveal className="space-y-4 text-[17px] leading-[1.7] text-muted">
        {about.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </Reveal>
      <Reveal delay={0.08}>
        <dl className="mt-10 grid gap-3 sm:grid-cols-3">
          {about.facts.map((fact) => (
            <div key={fact.label} className={`${card} p-5`}>
              <dt className="sr-only">{fact.label}</dt>
              <dd>
                <span className="font-display block text-[2.6rem]">{fact.value}</span>
                <span className="mt-2 block text-[13px] leading-snug text-subtle">{fact.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Section>
  );
}

export function Skills({ dict }: { dict: Dictionary }) {
  const { skills } = dict;
  return (
    <Section id="skills" title={skills.title} intro={skills.intro}>
      <div className="space-y-7">
        {skills.groups.map((group, i) => {
          const { icon: Icon, color } = skillIcons[group.id];
          return (
            <Reveal key={group.id} delay={Math.min(i, 3) * 0.04}>
              <Eyebrow className="flex items-center gap-2">
                <Icon className={`size-3.5 ${color}`} aria-hidden="true" />
                {group.title}
              </Eyebrow>
              <ul className="mt-3 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li key={item}>
                    <Badge>{item}</Badge>
                  </li>
                ))}
              </ul>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

export function Experience({ dict }: { dict: Dictionary }) {
  const { experience } = dict;
  return (
    <Section id="experience" title={experience.title}>
      <ol className="space-y-5">
        {experience.items.map((job) => (
          <li key={job.company + job.period}>
            <Reveal>
              <article className={`${card} p-6 sm:p-8`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="font-display grid size-14 shrink-0 place-items-center rounded-2xl border border-border bg-surface-2 text-2xl"
                    >
                      {job.company.slice(0, 1)}
                    </span>
                    <div>
                      <h3 className="font-display text-3xl">{job.role}</h3>
                      <p className="mt-1 text-[15px] text-muted">
                        {job.company} · {job.place}
                      </p>
                    </div>
                  </div>
                  <div className="text-start sm:text-end">
                    <span className="inline-flex rounded-full border border-border px-3 py-0.5 text-xs text-muted">
                      {job.note}
                    </span>
                    <p className="mt-2 text-[13px] text-subtle">{job.period}</p>
                  </div>
                </div>
                <ul className="mt-6 list-disc space-y-2.5 ps-5 text-[15px] leading-relaxed text-muted marker:text-subtle">
                  {job.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
                  {job.tags.map((t) => (
                    <li key={t}>
                      <Badge>{t}</Badge>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

const endYear = (period: string) => period.split(/[–-]/).pop()?.trim() ?? period;

export function Education({ dict }: { dict: Dictionary }) {
  const { education } = dict;
  return (
    <Section id="education" title={education.title}>
      <Reveal>
        <ol className="divide-y divide-border border-y border-border">
          {education.degrees.map((d) => (
            <li key={d.title} className="grid grid-cols-[5.5rem_1fr] gap-x-6 gap-y-1 py-5 sm:grid-cols-[7rem_1fr_auto]">
              <div>
                <span className="font-display block text-3xl">{endYear(d.period)}</span>
                <span className="mt-1 block text-[10px] uppercase tracking-[0.14em] text-subtle">{d.school}</span>
              </div>
              <div>
                <h3 className="text-[15px] font-medium leading-snug">{d.title}</h3>
                {d.detail && <p className="mt-1 text-sm text-muted">{d.detail}</p>}
              </div>
              <p className="col-start-2 text-xs text-subtle sm:col-start-auto sm:pt-1">{d.period}</p>
            </li>
          ))}
        </ol>
      </Reveal>

      <div className="mt-12 grid gap-10 sm:grid-cols-[1.5fr_1fr]">
        <Reveal delay={0.05}>
          <Eyebrow>{education.certTitle}</Eyebrow>
          <ul className="mt-3 divide-y divide-border">
            {education.certs.map((c) => (
              <li key={c.title} className="flex items-baseline justify-between gap-4 py-3">
                <div>
                  <p className="text-[15px] font-medium">{c.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{c.issuer}</p>
                </div>
                <span className="shrink-0 text-xs text-subtle">{c.date}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <Eyebrow>{education.langTitle}</Eyebrow>
          <ul className="mt-3 divide-y divide-border">
            {education.languages.map((l) => (
              <li key={l.name} className="flex items-baseline justify-between gap-4 py-3 text-[15px]">
                <span className="font-medium">{l.name}</span>
                <span className="text-sm text-muted">{l.level}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
