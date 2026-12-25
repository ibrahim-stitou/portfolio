"use client";

import { Play, RotateCcw } from "lucide-react";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { FILM_BACK, clock, FILM, filmSrc, openFilm } from "@/content/film";
import type { Dictionary } from "@/content/types";
import { PointField, reducedMotion } from "@/lib/points";

/** Room around the photo for points pushed out of the frame. */
const MARGIN = 56;

/**
 * The hero portrait, and the door to the film. The photo is secretly made of points: they part under the cursor,
 * and a wave crosses them once after the page loads. A click opens the film (a plain link without JavaScript).
 */
export function FilmPortrait({ dict }: { dict: Pick<Dictionary, "locale" | "film" | "about"> }) {
  const f = dict.film;
  const link = useRef<HTMLAnchorElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const host = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = link.current;
    const img = photo.current;
    const layer = host.current;
    if (!el || !img || !layer) return;
    const onBack = () => setSeen(true);
    window.addEventListener(FILM_BACK, onBack);
    if (reducedMotion()) return () => window.removeEventListener(FILM_BACK, onBack);

    let field: PointField | null = null;
    let size = 0;
    let frame = 0;
    let hover = false;
    let wave = -1; // start time of the automatic wave, in ms
    let push = 0;
    const aim = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };

    const drop = () => {
      field?.destroy();
      field = null;
    };
    const rest = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      push = 0;
      wave = -1;
      layer.hidden = true;
      img.style.opacity = "";
    };
    const loop = (now: number) => {
      if (document.documentElement.dataset.film || !field) return rest();
      let wanted = hover ? 1 : 0;
      if (wave >= 0 && !hover) {
        const k = (now - wave) / 1500;
        if (k >= 1) wave = -1;
        else {
          wanted = Math.sin(Math.PI * k);
          aim.x = at.x = MARGIN + size * (-0.15 + 1.3 * k);
          aim.y = at.y = MARGIN + size * (0.95 - 0.9 * k);
        }
      }
      push += (wanted - push) * 0.14;
      at.x += (aim.x - at.x) * 0.25;
      at.y += (aim.y - at.y) * 0.25;
      if (wanted === 0 && push < 0.01) return rest();
      const box = { x: MARGIN, y: MARGIN, w: size, h: size };
      field.draw({ k: 0, time: now / 1000, from: box, to: box, mouse: at, push });
      if (layer.hidden) {
        layer.hidden = false;
        img.style.opacity = "0";
      }
      frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (frame || !img.complete || !img.naturalWidth || document.documentElement.dataset.film) return;
      const w = img.offsetWidth;
      if (!field || w !== size) {
        drop();
        size = w;
        try {
          field = new PointField(176, 176, size + 2 * MARGIN, size + 2 * MARGIN);
        } catch {
          return;
        }
        field.paint("a", img, 22 / size);
        layer.append(field.canvas);
      }
      frame = requestAnimationFrame(loop);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = img.getBoundingClientRect();
      aim.x = e.clientX - r.left + MARGIN;
      aim.y = e.clientY - r.top + MARGIN;
      if (!hover) Object.assign(at, aim);
      hover = true;
      wake();
    };
    const leave = () => (hover = false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    const hello = window.setTimeout(() => {
      const r = img.getBoundingClientRect();
      if (hover || document.hidden || r.bottom < 0) return;
      wave = performance.now();
      wake();
    }, 1900);
    return () => {
      clearTimeout(hello);
      rest();
      drop();
      window.removeEventListener(FILM_BACK, onBack);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const onClick = (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    openFilm({ from: photo.current?.parentElement });
  };

  return (
    <a
      ref={link}
      href={filmSrc(dict.locale)}
      onClick={onClick}
      aria-label={f.open}
      aria-haspopup="dialog"
      title={`${f.watch} (F)`}
      className="film-portrait group relative block size-28 rounded-[22px] sm:size-44"
    >
      <svg aria-hidden="true" className="film-orbit">
        <rect x="1.5" y="1.5" rx="28" pathLength={360} />
      </svg>
      <span data-film-portrait="" className="block size-full">
        <img
          ref={photo}
          src="/portrait.webp"
          srcSet="/portrait-sm.webp 280w, /portrait.webp 560w"
          sizes="(min-width: 640px) 176px, 112px"
          alt={dict.about.photoAlt}
          width={560}
          height={560}
          fetchPriority="high"
          className="size-full rounded-[22px] object-cover shadow-2xl shadow-black/30"
        />
      </span>
      <span ref={host} hidden className="pointer-events-none absolute" style={{ inset: -MARGIN }} />
      <span className="absolute -bottom-3.5 left-1/2 inline-flex h-7 -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-fg px-3 text-xs font-medium text-bg shadow-lg shadow-black/30 transition-transform duration-300 group-hover:scale-105">
        {seen ? <RotateCcw className="size-3" aria-hidden="true" /> : <Play className="size-2.5 fill-current" aria-hidden="true" />}
        {seen ? f.again : f.watch}
        <span className="tabular-nums opacity-60 max-sm:hidden">{clock(FILM.duration)}</span>
      </span>
    </a>
  );
}
