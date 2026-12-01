import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/content/types";
import { Gallery } from "./Gallery";
import { GitHubIcon } from "./icons";
import { Reveal } from "./Reveal";
import { Badge, Section } from "./Section";

export function Projects({ dict }: { dict: Dictionary }) {
  const { projects, ui } = dict;
  return (
    <Section id="projects" index="04" title={projects.title} intro={projects.intro}>
      <div className="space-y-10">
        {projects.items.map((project) => (
          <Reveal key={project.id}>
            <article
              aria-labelledby={`${project.id}-title`}
              className="group overflow-hidden rounded-2xl border border-border bg-surface transition duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-[0_18px_50px_-25px_var(--accent)] motion-reduce:hover:translate-y-0"
            >
              <div className="grid lg:grid-cols-[1.05fr_1fr]">
                <div className="border-b border-border p-4 sm:p-5 lg:border-b-0 lg:border-e">
                  <Gallery shots={project.shots} ui={ui} />
                </div>

                <div className="flex flex-col p-6 sm:p-8">
                  <p className="font-mono text-xs uppercase tracking-wider text-accent">{project.kicker}</p>
                  <h3 id={`${project.id}-title`} className="mt-2 text-2xl font-semibold tracking-tight">
                    {project.title}
                  </h3>
                  <p className="mt-3 leading-relaxed text-muted">{project.summary}</p>

                  <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-muted">
                    {project.highlights.map((h) => (
                      <li key={h} className="flex gap-3">
                        <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Stack">
                    {project.stack.map((s) => (
                      <li key={s}>
                        <Badge accent>{s}</Badge>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-7">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <GitHubIcon className="size-4" />
                      {ui.viewCode}
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {project.repos.map((repo) => (
                        <li key={repo.href}>
                          <a
                            href={repo.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 font-mono text-xs transition-colors hover:border-accent hover:text-accent"
                          >
                            {repo.label}
                            <ArrowUpRight className="size-3.5" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
