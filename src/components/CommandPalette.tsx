"use client";

import { ArrowUpRight, Copy, CornerDownLeft, Download, DraftingCompass, Hash, Film, Languages, Search, SunMoon, Terminal as TerminalIcon } from "lucide-react";
import { type ComponentType, type SVGProps, useEffect, useMemo, useRef, useState } from "react";
import { openFilm } from "@/content/film";
import { site } from "@/content/site";
import type { Dictionary } from "@/content/types";
import { OPEN_PALETTE, OPEN_TERMINAL, toggleBlueprint, toggleTheme } from "@/lib/theme";
import { GitHubIcon, LinkedInIcon } from "./icons";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
interface Command {
  id: string;
  group: string;
  label: string;
  icon: Icon;
  run: () => void;
}

const SECTIONS = [
  "about",
  "skills",
  "pipeline",
  "experience",
  "projects",
  "architecture",
  "evolution",
  "education",
  "contact",
] as const;

/** Accent- and case-insensitive match, so "experience" finds "Expérience". */
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function download(href: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = "";
  a.click();
}

/** Ctrl/⌘ + K palette: jump to a section, download the CV, copy the e-mail, switch theme or language. */
export function CommandPalette({
  dict,
}: {
  dict: Pick<Dictionary, "locale" | "nav" | "ui" | "hero" | "film" | "pipeline" | "architecture" | "evolution">;
}) {
  const { ui, nav, hero, film } = dict;
  const pipelineTitle = dict.pipeline.title;
  const architectureTitle = dict.architecture.title;
  const evolutionTitle = `${dict.evolution.title} · ${dict.evolution.kicker.split(" · ")[0]}`;
  const sectionLabel = useMemo<Record<(typeof SECTIONS)[number], string>>(
    () => ({ ...nav, pipeline: pipelineTitle, architecture: architectureTitle, evolution: evolutionTitle }),
    [nav, pipelineTitle, architectureTitle, evolutionTitle],
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const commands = useMemo<Command[]>(() => {
    const otherHref = dict.locale === "fr" ? "/en/" : "/";
    return [
      ...SECTIONS.map((id) => ({
        id: `go-${id}`,
        group: ui.paletteNav,
        label: sectionLabel[id],
        icon: Hash,
        run: () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }),
      })),
      { id: "film", group: ui.paletteActions, label: `${film.watch} · 1:31 (F)`, icon: Film, run: () => openFilm() },
      { id: "cv", group: ui.paletteActions, label: hero.cv, icon: Download, run: () => download(hero.cvHref) },
      { id: "cv-alt", group: ui.paletteActions, label: `${hero.cvAlt} (PDF)`, icon: Download, run: () => download(hero.cvAltHref) },
      {
        id: "copy",
        group: ui.paletteActions,
        label: ui.copyEmail,
        icon: Copy,
        run: () => void navigator.clipboard?.writeText(site.email).catch(() => {}),
      },
      {
        id: "terminal",
        group: ui.paletteActions,
        label: dict.locale === "fr" ? "Ouvrir le terminal (T)" : "Open the terminal (T)",
        icon: TerminalIcon,
        run: () => window.dispatchEvent(new Event(OPEN_TERMINAL)),
      },
      { id: "theme", group: ui.paletteActions, label: ui.toggleTheme, icon: SunMoon, run: () => toggleTheme() },
      { id: "blueprint", group: ui.paletteActions, label: `${ui.blueprint} (B)`, icon: DraftingCompass, run: toggleBlueprint },
      {
        id: "lang",
        group: ui.paletteActions,
        label: ui.switchLang,
        icon: Languages,
        run: () => window.location.assign(otherHref),
      },
      { id: "github", group: ui.paletteLinks, label: "GitHub", icon: GitHubIcon, run: () => window.open(site.github, "_blank", "noopener") },
      { id: "linkedin", group: ui.paletteLinks, label: "LinkedIn", icon: LinkedInIcon, run: () => window.open(site.linkedin, "_blank", "noopener") },
    ];
  }, [dict.locale, ui, hero, film, sectionLabel]);

  const results = useMemo(() => {
    const q = fold(query.trim());
    return q ? commands.filter((c) => fold(`${c.label} ${c.group}`).includes(q)) : commands;
  }, [commands, query]);

  useEffect(() => {
    const open = () => {
      const dialog = dialogRef.current;
      if (!dialog || dialog.open) return;
      setQuery("");
      setActive(0);
      dialog.showModal();
      inputRef.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialogRef.current?.open) dialogRef.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE, open);
    };
  }, []);

  const run = (command: Command | undefined) => {
    if (!command) return;
    dialogRef.current?.close();
    command.run();
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (results.length ? (i + step + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    }
  };

  useEffect(() => {
    document.getElementById(`cmd-${results[active]?.id}`)?.scrollIntoView({ block: "nearest" });
  }, [active, results]);

  let lastGroup = "";
  return (
    <dialog
      ref={dialogRef}
      aria-label={ui.paletteOpen}
      onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
      className="mx-auto mt-[14vh] w-[min(560px,calc(100vw-2rem))] max-w-none overflow-hidden rounded-2xl border border-border bg-surface p-0 text-fg shadow-2xl shadow-black/50"
    >
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search className="size-4 shrink-0 text-subtle" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onInputKey}
          placeholder={ui.palettePlaceholder}
          aria-label={ui.palettePlaceholder}
          role="combobox"
          aria-expanded="true"
          aria-controls="cmd-list"
          aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
          className="h-13 w-full bg-transparent text-[15px] outline-none placeholder:text-subtle"
        />
        <kbd className="rounded-md border border-border px-1.5 py-0.5 text-[10px] text-subtle">Esc</kbd>
      </div>

      <ul id="cmd-list" role="listbox" className="max-h-[min(360px,55vh)] overflow-y-auto p-2">
        {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-subtle">{ui.paletteEmpty}</li>}
        {results.map((c, i) => {
          const header = c.group !== lastGroup ? c.group : null;
          lastGroup = c.group;
          const Icon = c.icon;
          const selected = i === active;
          return (
            <li key={c.id} role="presentation">
              {header && (
                <p className="px-3 pb-1.5 pt-3 text-[10px] font-medium uppercase tracking-[0.14em] text-subtle first:pt-1">
                  {header}
                </p>
              )}
              <div
                id={`cmd-${c.id}`}
                role="option"
                aria-selected={selected}
                onPointerMove={() => setActive(i)}
                onClick={() => run(c)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  selected ? "bg-surface-2 text-fg" : "text-muted"
                }`}
              >
                <Icon className="size-4 shrink-0 text-subtle" aria-hidden="true" />
                <span className="flex-1 truncate">{c.label}</span>
                {c.group === ui.paletteLinks && <ArrowUpRight className="size-3.5 text-subtle" aria-hidden="true" />}
                {selected && <CornerDownLeft className="size-3.5 text-subtle" aria-hidden="true" />}
              </div>
            </li>
          );
        })}
      </ul>
    </dialog>
  );
}
