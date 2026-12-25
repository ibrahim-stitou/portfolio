import { ArrowUpRight } from "lucide-react";
import { type ChapterId, FILM } from "@/content/film";
import type { Dictionary } from "@/content/types";
import { FilmCue } from "./Cinema";
import { DemoVideo } from "./DemoVideo";
import { Gallery } from "./Gallery";
import { GitHubIcon } from "./icons";
import { Reveal } from "./Reveal";
import { Badge, card, Eyebrow, Section } from "./Section";

export function Projects({ dict }: { dict: Dictionary }) {
  const { projects, ui } = dict;
  return (
    <Section id="projects" title={projects.title} intro={projects.intro}>
      <div className="space-y-6">
        {projects.items.map((project) => (
          <Reveal key={project.id}>
            <article aria-labelledby={`${project.id}-title`} className={`${card} p-3`}>
              <Gallery
                shots={project.shots}
                ui={ui}
                lead={project.demo && <DemoVideo {...project.demo} playWithSound={ui.playWithSound} />}
              />

              <div className="px-3 pb-4 pt-6 sm:px-5 sm:pb-6">
                <div className="flex items-center justify-between gap-4">
                  <Eyebrow>{project.kicker}</Eyebrow>
                  {FILM.chapters.some((c) => c.id === project.id) && <FilmCue id={project.id as ChapterId} film={dict.film} />}
                </div>
                <h3 id={`${project.id}-title`} className="font-display mt-2 text-4xl">
                  {project.title}
                </h3>
                <p className="mt-3 text-[16px] leading-relaxed text-muted">{project.summary}</p>

                <ul className="mt-5 list-disc space-y-2 ps-5 text-[15px] leading-relaxed text-muted marker:text-subtle">
                  {project.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>

                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                  {project.stack.map((s) => (
                    <li key={s}>
                      <Badge>{s}</Badge>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-5">
                  {project.live && (
                    <a
                      href={project.live.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="me-3 inline-flex items-center gap-1.5 rounded-lg bg-fg px-3.5 py-1.5 text-xs font-semibold text-bg transition-opacity hover:opacity-85"
                    >
                      {project.live.label}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                  <p className="me-2 flex items-center gap-2 text-[13px] text-subtle">
                    <GitHubIcon className="size-4" />
                    {ui.viewCode}
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {project.repos.map((repo) => (
                      <li key={repo.href}>
                        <a
                          href={repo.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-medium transition-colors hover:border-fg/30"
                        >
                          {repo.label}
                          <ArrowUpRight className="size-3.5 text-subtle" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
