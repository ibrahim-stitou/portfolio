"use client";

import { ArrowRight, Dumbbell, Flame, type LucideIcon, Play, ShoppingBag } from "lucide-react";
import { useRef, useState } from "react";
import { repos } from "@/content/site";
import type { Dictionary } from "@/content/types";
import { FilmCue } from "./Cinema";
import { GitHubIcon } from "./icons";
import { Reveal } from "./Reveal";
import { Badge, card, Eyebrow, Section } from "./Section";

type Module = Dictionary["evolution"]["modules"][number];

const MODULE_STYLE: Record<Module["id"], { icon: LucideIcon; color: string; tint: string }> = {
  calories: { icon: Flame, color: "text-orange-400", tint: "bg-orange-400/10 border-orange-400/25" },
  exercises: { icon: Dumbbell, color: "text-sky-400", tint: "bg-sky-400/10 border-sky-400/25" },
  store: { icon: ShoppingBag, color: "text-emerald-400", tint: "bg-emerald-400/10 border-emerald-400/25" },
};

const DURATION = 628.6;
const SPEEDS = [1, 1.5, 2] as const;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Evolution (2024): chaptered demo player, the three apps in one, and how the way I build changed since. */
export function Evolution({ dict }: { dict: Dictionary }) {
  const { evolution: e } = dict;
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);

  const chapters = e.chapters;
  let active = 0;
  chapters.forEach((c, i) => {
    if (time >= c.t) active = i;
  });
  const end = (i: number) => chapters[i + 1]?.t ?? DURATION;
  const progress = (i: number) =>
    i < active ? 1 : i > active ? 0 : Math.min(1, Math.max(0, (time - chapters[i].t) / (end(i) - chapters[i].t)));

  const seek = (i: number, reveal = false) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = chapters[i].t;
    setTime(chapters[i].t);
    void v.play().catch(() => {});
    if (reveal) playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const setRate = (s: (typeof SPEEDS)[number]) => {
    setSpeed(s);
    if (videoRef.current) videoRef.current.playbackRate = s;
  };

  return (
    <Section id="evolution" kicker={e.kicker} title={e.title} intro={e.summary} aside={<FilmCue id="evolution" film={dict.film} />}>
      {/* Chaptered player */}
      <Reveal>
        <div ref={playerRef} className={`${card} overflow-hidden p-3`}>
          <div className="relative overflow-hidden rounded-2xl border border-border bg-black">
            <video
              ref={videoRef}
              poster="/projects/evolution/poster.webp"
              preload="none"
              playsInline
              controls={started}
              onPlay={() => setStarted(true)}
              onTimeUpdate={(ev) => setTime(ev.currentTarget.currentTime)}
              onRateChange={(ev) => {
                const r = ev.currentTarget.playbackRate;
                if (SPEEDS.includes(r as (typeof SPEEDS)[number])) setSpeed(r as (typeof SPEEDS)[number]);
              }}
              aria-label={`${e.title} · ${e.player.label}`}
              className="block aspect-video w-full"
            >
              <source src="/projects/evolution/demo.mp4" type="video/mp4" />
            </video>
            {!started && (
              <button
                type="button"
                onClick={() => seek(0)}
                className="group absolute inset-0 grid place-items-center bg-gradient-to-t from-black/70 via-black/10 to-transparent"
              >
                <span className="grid size-20 place-items-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                  <Play className="ms-1 size-8 fill-current" aria-hidden="true" />
                </span>
                <span className="absolute bottom-4 start-5 text-start text-white">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-white/70">{e.player.label}</span>
                  <span className="font-display block text-2xl">
                    {e.title} · {e.player.length}
                  </span>
                </span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-2 pt-5">
            <Eyebrow>{e.player.chapters}</Eyebrow>
            <div className="flex items-center gap-2 text-xs text-subtle" role="group" aria-label={e.player.speed}>
              <span>{e.player.speed}</span>
              <span className="flex rounded-lg border border-border bg-surface-2 p-0.5">
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={speed === s}
                    onClick={() => setRate(s)}
                    className={`rounded-md px-2 py-0.5 tabular-nums transition-colors ${
                      speed === s ? "bg-fg text-bg" : "hover:text-fg"
                    }`}
                  >
                    {s}×
                  </button>
                ))}
              </span>
            </div>
          </div>

          <ol className="grid grid-cols-2 gap-2 px-2 pb-2 sm:grid-cols-4">
            {chapters.map((c, i) => {
              const on = started && i === active;
              return (
                <li key={c.t}>
                  <button
                    type="button"
                    onClick={() => seek(i)}
                    aria-current={on ? "step" : undefined}
                    className={`group block w-full rounded-xl border p-1.5 text-start transition-colors ${
                      on ? "border-accent/60 bg-accent-soft" : "border-transparent hover:border-border hover:bg-surface-2"
                    }`}
                  >
                    <span className="relative block overflow-hidden rounded-lg border border-border">
                      <img
                        src={`/projects/evolution/ch-${i}.webp`}
                        alt=""
                        width={320}
                        height={180}
                        loading="lazy"
                        decoding="async"
                        className={`aspect-video w-full object-cover transition duration-300 ${
                          on ? "" : "opacity-70 group-hover:opacity-100"
                        }`}
                      />
                      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-black/40">
                        <span
                          className="block h-full bg-accent transition-[width] duration-300"
                          style={{ width: `${progress(i) * 100}%` }}
                        />
                      </span>
                    </span>
                    <span className="mt-1.5 flex items-baseline gap-2 px-0.5">
                      <span className="text-[11px] tabular-nums text-subtle">{clock(c.t)}</span>
                      <span className={`truncate text-[13px] ${on ? "font-medium text-fg" : "text-muted"}`}>
                        {c.label}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </Reveal>

      {/* Three apps in one */}
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {e.modules.map((m, i) => {
          const { icon: Icon, color, tint } = MODULE_STYLE[m.id];
          const ch = chapters[m.chapter];
          return (
            <Reveal key={m.id} delay={i * 0.06} className="h-full">
              <article className={`${card} flex h-full flex-col p-5`}>
                <span className={`grid size-10 place-items-center rounded-xl border ${tint}`}>
                  <Icon className={`size-5 ${color}`} aria-hidden="true" />
                </span>
                <h3 className="font-display mt-4 text-3xl">{m.title}</h3>
                <p className="text-sm text-subtle">{m.tagline}</p>
                <ul className="mt-4 space-y-2 text-[13.5px] leading-snug text-muted">
                  {m.features.map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <span aria-hidden="true" className={`mt-[7px] size-1 shrink-0 rounded-full bg-current ${color}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => seek(m.chapter, true)}
                  className="group mt-auto inline-flex items-center gap-2 self-start pt-5 text-[13px] font-medium text-fg"
                >
                  <span className="grid size-7 place-items-center rounded-full border border-border bg-surface-2 transition-colors group-hover:border-fg/30">
                    <Play className="ms-0.5 size-3 fill-current" aria-hidden="true" />
                  </span>
                  {e.player.watch}
                  <span className="tabular-nums text-subtle">· {clock(ch.t)}</span>
                </button>
              </article>
            </Reveal>
          );
        })}
      </div>

      {/* Figures and stack */}
      <Reveal>
        <div className="mt-6 grid gap-6 border-y border-border py-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <dl className="flex gap-8">
            {e.stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="font-display block text-4xl">{s.value}</span>
                  <span className="mt-1 block max-w-[8rem] text-xs leading-snug text-subtle">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="sm:justify-self-end">
            <ul className="flex flex-wrap gap-1.5 sm:justify-end" aria-label="Stack">
              {e.stack.map((s) => (
                <li key={s}>
                  <Badge>{s}</Badge>
                </li>
              ))}
            </ul>
            <a
              href={repos.evolution}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-[13px] text-subtle transition-colors hover:text-fg sm:float-right"
            >
              <GitHubIcon className="size-4" />
              {e.repoLabel} · evolution-
            </a>
          </div>
        </div>
      </Reveal>

      {/* Then and now */}
      <Reveal>
        <div className="mt-12">
          <h3 className="font-display text-[2rem] leading-tight">
            {e.then.title.split(",")[0]},<span className="italic">{e.then.title.split(",").slice(1).join(",")}</span>
          </h3>
          <p className="mt-2 max-w-xl text-[15px] text-muted">{e.then.intro}</p>

          <div className="mt-6 grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
            <Era era={e.then.from} tone="from" />
            <div aria-hidden="true" className="evo-arrow grid place-items-center py-1 md:px-2">
              <ArrowRight className="size-4 rotate-90 text-accent md:rotate-0" />
            </div>
            <Era era={e.then.to} tone="to" />
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

function Era({ era, tone }: { era: Dictionary["evolution"]["then"]["from"]; tone: "from" | "to" }) {
  const to = tone === "to";
  return (
    <div className={`${card} p-5 ${to ? "border-accent/40" : ""}`}>
      <p className="flex items-baseline justify-between gap-3">
        <span className={`font-display text-5xl ${to ? "text-accent" : "text-subtle"}`}>{era.year}</span>
        <span className="text-xs uppercase tracking-[0.14em] text-subtle">{era.label}</span>
      </p>
      <ul className="mt-4 space-y-2 text-sm">
        {era.items.map((item) => (
          <li key={item} className={`flex gap-2.5 ${to ? "text-fg" : "text-subtle"}`}>
            <span aria-hidden="true" className={`w-3 shrink-0 font-medium ${to ? "text-accent" : ""}`}>
              {to ? "+" : "–"}
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
