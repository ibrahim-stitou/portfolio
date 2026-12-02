"use client";

import { useEffect, useState } from "react";

/** Current time in Tangier, filled in after hydration so the static HTML never shows a stale time. */
export function LocalTime({ locale, label }: { locale: string; label: string }) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const format = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
      timeZone: "Africa/Casablanca",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, [locale]);

  if (!time) return null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true">·</span>
      <time className="tabular-nums text-fg/80">{time}</time> {label}
    </span>
  );
}
