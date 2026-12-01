import {
  Award,
  BrainCircuit,
  Cloud,
  Database,
  GraduationCap,
  Languages,
  LayoutTemplate,
  type LucideIcon,
  Server,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { Dictionary, SkillGroup } from "@/content/types";
import { Reveal } from "./Reveal";
import { Badge, Section } from "./Section";

const skillIcons: Record<SkillGroup["id"], LucideIcon> = {
  backend: Server,
  frontend: LayoutTemplate,
  data: Database,
  ai: BrainCircuit,
  devops: Cloud,
  security: ShieldCheck,
  tools: Wrench,
};

export function About({ dict }: { dict: Dictionary }) {
  const { about } = dict;
  return (
    <Section id="about" index="01" title={about.title}>
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <Reveal className="space-y-4 text-lg leading-relaxed text-muted">
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Reveal>
        <Reveal delay={0.1} className="space-y-4">
          <figure className="relative mx-auto max-w-xs overflow-hidden rounded-2xl border border-border bg-surface lg:max-w-none">
            <img
              src="/portrait.webp"
              srcSet="/portrait-sm.webp 280w, /portrait.webp 560w"
              sizes="(min-width: 1024px) 360px, 320px"
              alt={about.photoAlt}
              width={560}
              height={560}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full object-cover"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 font-mono text-xs text-white/90">
              <span className="text-[#34d399]">ibrahim@tanger</span>:~$ <span className="caret" aria-hidden="true" />
            </figcaption>
          </figure>
          <dl className="grid gap-3 sm:grid-cols-3">
            {about.facts.map((fact) => (
              <div key={fact.label} className="rounded-xl border border-border bg-surface p-4">
                <dt className="sr-only">{fact.label}</dt>
                <dd>
                  <span className="block font-mono text-xl font-semibold text-accent">{fact.value}</span>
                  <span className="mt-1 block text-sm text-muted">{fact.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  );
}

export function Skills({ dict }: { dict: Dictionary }) {
  const { skills } = dict;
  return (
    <Section id="skills" index="02" title={skills.title} intro={skills.intro}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skills.groups.map((group, i) => {
          const Icon = skillIcons[group.id];
          return (
            <Reveal
              key={group.id}
              delay={(i % 3) * 0.05}
              className={group.id === "devops" ? "sm:col-span-2 lg:col-span-2" : undefined}
            >
              <div className="h-full rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent/50">
                <h3 className="flex items-center gap-2.5 font-semibold">
                  <span className="grid size-8 place-items-center rounded-lg bg-accent-soft text-accent">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  {group.title}
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li key={item}>
                      <Badge>{item}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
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
    <Section id="experience" index="03" title={experience.title}>
      <ol className="relative border-s border-border">
        {experience.items.map((job) => (
          <li key={job.company + job.period} className="ms-6 pb-2">
            <span
              aria-hidden="true"
              className="absolute -start-[5px] mt-2 size-2.5 rounded-full bg-accent ring-4 ring-bg"
            />
            <Reveal>
              <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="text-xl font-semibold">
                    {job.role} <span className="text-accent">· {job.company}</span>
                  </h3>
                  <p className="font-mono text-sm text-muted">{job.period}</p>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {job.place} · {job.note}
                </p>
                <ul className="mt-5 space-y-3">
                  {job.bullets.map((b) => (
                    <li key={b} className="flex gap-3 leading-relaxed text-muted">
                      <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
                  {job.tags.map((t) => (
                    <li key={t}>
                      <Badge accent>{t}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Education({ dict }: { dict: Dictionary }) {
  const { education } = dict;
  return (
    <Section id="education" index="05" title={education.title}>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <ol className="space-y-4">
          {education.degrees.map((d, i) => (
            <li key={d.title}>
              <Reveal delay={i * 0.05} className="flex gap-4 rounded-xl border border-border bg-surface p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
                  <GraduationCap className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold leading-snug">{d.title}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {d.school} · <span className="font-mono">{d.period}</span>
                  </p>
                  {d.detail && <p className="mt-1 text-sm text-accent">{d.detail}</p>}
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="space-y-6">
          <Reveal delay={0.1}>
            <div className="rounded-xl border border-border bg-surface p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <Award className="size-5 text-accent" aria-hidden="true" />
                {education.certTitle}
              </h3>
              <ul className="mt-4 divide-y divide-border">
                {education.certs.map((c) => (
                  <li key={c.title} className="py-3 first:pt-0 last:pb-0">
                    <p className="font-medium">{c.title}</p>
                    <p className="mt-0.5 text-sm text-muted">
                      {c.issuer} · <span className="font-mono">{c.date}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="rounded-xl border border-border bg-surface p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <Languages className="size-5 text-accent" aria-hidden="true" />
                {education.langTitle}
              </h3>
              <ul className="mt-4 space-y-2">
                {education.languages.map((l) => (
                  <li key={l.name} className="flex justify-between gap-4 text-sm">
                    <span className="font-medium">{l.name}</span>
                    <span className="text-muted">{l.level}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
