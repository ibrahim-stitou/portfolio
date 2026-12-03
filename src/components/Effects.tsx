"use client";

import { useEffect } from "react";
import { toggleBlueprint } from "@/lib/theme";

/**
 * Page-wide pointer and scroll effects, one listener each:
 * - --scroll (0..1) on <html>, drives the signal on the left rail;
 * - --mx / --my on the nearest `.spot` element under the pointer, drives spotlights.
 * Both only write CSS variables, batched to one update per animation frame.
 * Also: the B key toggles blueprint mode (ignored while typing).
 */
export function Effects() {
  useEffect(() => {
    const root = document.documentElement;
    let scrollFrame = 0;
    const onScroll = () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        const max = root.scrollHeight - root.clientHeight;
        root.style.setProperty("--scroll", max > 0 ? (root.scrollTop / max).toFixed(4) : "0");
      });
    };

    let pointerFrame = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        const el = (e.target as Element | null)?.closest?.<HTMLElement>(".spot");
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "b" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable='true']")) return;
      toggleBlueprint();
    };

    const stopDecrypt = decryptHeadings();
    greetConsole();

    onScroll();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    document.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(pointerFrame);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", onPointer);
      stopDecrypt();
    };
  }, []);
  return null;
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>/\\|{}";

/**
 * Section titles "decrypt" the first time they scroll into view: letters resolve left to right
 * out of random glyphs. Screen readers get the real title through aria-label meanwhile.
 */
function decryptHeadings() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const frames: number[] = [];
  const run = (el: HTMLElement) => {
    const text = el.textContent ?? "";
    if (!text.trim()) return;
    el.setAttribute("aria-label", text);
    const total = 26;
    let frame = 0;
    const tick = () => {
      const done = frame / total;
      el.textContent = [...text]
        .map((ch, i) => (ch === " " || i / text.length < done ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
        .join("");
      if (frame++ < total) frames.push(requestAnimationFrame(tick));
      else {
        el.textContent = text;
        el.removeAttribute("aria-label");
      }
    };
    tick();
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        run(e.target as HTMLElement);
      }
    },
    { threshold: 0.9 },
  );
  document.querySelectorAll<HTMLElement>("main h2[data-code]").forEach((h) => h.childElementCount === 0 && io.observe(h));
  return () => {
    io.disconnect();
    frames.forEach(cancelAnimationFrame);
  };
}

/** A note for whoever opens the devtools, plus a hire() helper. Logged once per page load. */
function greetConsole() {
  const w = window as Window & { hire?: () => string; __greeted?: boolean };
  if (w.__greeted) return;
  w.__greeted = true;
  const fr = document.documentElement.lang === "fr";
  const email = "stitou.brahim.stitou@gmail.com";
  w.hire = () => {
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(fr ? "Vu dans la console" : "Found you in the console")}`;
    return fr ? "Ouverture de votre messagerie…" : "Opening your mail client…";
  };
  console.log(
    "%cIbrahim %cStitou",
    "font: 400 34px 'Instrument Serif', Georgia, serif; color: #e4e4e7;",
    "font: italic 400 34px 'Instrument Serif', Georgia, serif; color: #7c9cff;",
  );
  console.log(
    fr
      ? "%cVous lisez la console ? On devrait parler.\n%cTapez hire() pour m'écrire, ou appuyez sur T pour ouvrir le terminal du site."
      : "%cReading the console? We should talk.\n%cType hire() to write to me, or press T to open the site's terminal.",
    "font: 13px system-ui, sans-serif; color: #a1a1aa;",
    "font: 12px ui-monospace, monospace; color: #7c9cff;",
  );
}
