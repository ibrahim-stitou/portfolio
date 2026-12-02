"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { GitHubIcon } from "./icons";

interface Push {
  repo: string;
  at: string;
}

const CACHE_KEY = "git-pulse";
const user = site.github.split("/").pop();

/**
 * Latest public push on GitHub, fetched in the browser (public API, no token).
 * Cached for the session; renders nothing if the API is unreachable or rate-limited.
 */
export function GitPulse({ locale, label }: { locale: string; label: string }) {
  const [push, setPush] = useState<Push | null>(null);
  const [, tick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        setPush(JSON.parse(cached));
        return;
      }
    } catch {
      /* storage unavailable: fetch instead */
    }
    fetch(`https://api.github.com/users/${user}/events/public?per_page=30`, {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((events: { type: string; repo: { name: string }; created_at: string }[]) => {
        const e = events.find((ev) => ev.type === "PushEvent");
        if (!e || cancelled) return;
        const value = { repo: e.repo.name.split("/").pop() ?? e.repo.name, at: e.created_at };
        setPush(value);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(value));
        } catch {
          /* ignore */
        }
      })
      .catch(() => {});
    const id = setInterval(() => tick((n) => n + 1), 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (!push) return null;
  return (
    <a
      href={`${site.github}/${push.repo}`}
      target="_blank"
      rel="noopener noreferrer"
      className="git-pulse inline-flex items-center gap-2 rounded-full border border-border bg-surface-2/70 py-1 pe-3 ps-1.5 text-xs text-subtle backdrop-blur transition-colors hover:border-fg/30 hover:text-fg"
    >
      <span className="grid size-5 place-items-center rounded-full bg-bg">
        <GitHubIcon className="size-3" />
      </span>
      <span>
        {label} <span className="font-medium text-fg">{push.repo}</span> · {ago(push.at, locale)}
      </span>
    </a>
  );
}

function ago(iso: string, locale: string) {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const s = (new Date(iso).getTime() - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit);
  return rtf.format(0, "minute");
}
