"use client";

import { ArrowDownRight, Maximize, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { chapterStart, clock, FILM, FILM_BACK, filmSrc, OPEN_FILM, type OpenFilm, openFilm } from "@/content/film";
import type { Dictionary, Locale } from "@/content/types";
import { type Box, boxOf, CLOUD, PointField, reducedMotion } from "@/lib/points";

type Phase = "idle" | "opening" | "open" | "closing";

const ACCENT = "#a78bfa";
const PHOTO_RADIUS = 22;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const chapterAt = (t: number) => FILM.chapters.reduce((found, c, i) => (t >= c.t ? i : found), 0);
const chapterEnd = (i: number) => FILM.chapters[i + 1]?.t ?? FILM.duration;
const portraitEl = () => document.querySelector<HTMLElement>("[data-film-portrait]");

function inView(el: Element | null | undefined): el is HTMLElement {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 60 && r.top < window.innerHeight - 20;
}

/** Phones, data saver and slow links get the 720p file. */
function prefersSmall() {
  const link = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return (
    window.matchMedia("(max-width: 767px), (max-height: 480px)").matches ||
    !!link?.saveData ||
    /2g|3g/.test(link?.effectiveType ?? "")
  );
}

/**
 * The presentation film. It springs out of the element that opened it (usually the portrait), which bursts into
 * 40,000 points: the film opens on that same cloud. When it ends or closes, its picture shatters and pours back.
 * Opened with openFilm(), the F key, or a link to #film (#film=34 starts at 34 s).
 */
export function Cinema({ dict }: { dict: Pick<Dictionary, "locale" | "film"> }) {
  const f = dict.film;
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const hold = useRef<HTMLCanvasElement>(null);
  const points = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLDivElement>(null);
  const timeText = useRef<HTMLSpanElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const stop = useRef<() => void>(() => {});
  const phaseRef = useRef<Phase>("idle");
  const langRef = useRef<Locale>(dict.locale);
  const scrubbing = useRef(false);

  const [phase, setPhaseState] = useState<Phase>("idle");
  const [lang, setLang] = useState<Locale>(dict.locale);
  const [chapter, setChapter] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);

  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };

  const play = useCallback(() => {
    setBlocked(false);
    video.current?.play().catch((e: Error) => {
      // Browsers refuse sound without a click (a visitor arriving on #film): offer a play button instead.
      if (e.name === "NotAllowedError") setBlocked(true);
    });
  }, []);

  /** Runs `frame(seconds)` on every animation frame until it returns false; only one at a time. */
  const animate = (field: PointField, frame: (s: number) => boolean, done: () => void) => {
    stop.current();
    const start = performance.now();
    let id = 0;
    const end = () => {
      cancelAnimationFrame(id);
      field.destroy();
      stop.current = () => {};
    };
    stop.current = end;
    points.current?.append(field.canvas);
    const loop = (now: number) => {
      if (frame(Math.max(0, now - start) / 1000)) id = requestAnimationFrame(loop);
      else {
        end();
        done();
      }
    };
    loop(start);
  };

  const finish = useCallback(() => {
    delete document.documentElement.dataset.film;
    if (dialog.current?.open) dialog.current.close();
    video.current?.pause();
    if (video.current) video.current.volume = 1;
    setPhase("idle");
    if (location.hash.startsWith("#film")) history.replaceState(null, "", location.pathname);
    window.dispatchEvent(new Event(FILM_BACK));
  }, []);

  const open = useCallback(
    ({ t = 0, from: el }: OpenFilm = {}) => {
      const v = video.current;
      if (!v || !dialog.current || phaseRef.current !== "idle") return;
      const portrait = portraitEl();
      const source = el ?? portrait;
      from.current = source;
      const visible = inView(source);
      const a: Box = visible ? boxOf(source) : { x: innerWidth / 2 - 20, y: innerHeight / 2 - 20, w: 40, h: 40 };
      const photo = visible && source === portrait ? portrait.querySelector("img") : null;

      setPhase("opening");
      setFailed(false);
      dialog.current.showModal();
      dialog.current.focus({ preventScroll: true });
      const src = filmSrc(langRef.current, prefersSmall());
      if (!v.src.endsWith(src)) v.src = src;
      v.currentTime = t;
      play();

      const reveal = () => phaseRef.current === "opening" && setPhase("open");
      if (reducedMotion()) return reveal();
      let field: PointField;
      try {
        const n = innerWidth < 768 ? 130 : 200;
        field = new PointField(n, n, innerWidth, innerHeight);
      } catch {
        return reveal();
      }
      field.paint("a", photo ?? ACCENT, photo ? PHOTO_RADIUS / a.w : 0.4);
      field.paint("b", CLOUD);
      if (photo) document.documentElement.dataset.film = "portrait";
      const to = boxOf(v);
      let leaving = -1;
      // The cloud is also the loader: it drifts until the first picture of the film is there.
      animate(
        field,
        (s) => {
          // Not the "playing" event: it can come a second before the clock really starts.
          if (leaving < 0 && s > 0.95 && !v.paused && v.readyState >= 2 && v.currentTime > t + 0.03) {
            leaving = s;
            reveal();
          }
          const fade = leaving < 0 ? 1 : 1 - (s - leaving) / 0.9;
          field.draw({ k: clamp(s / 1.3), time: s, from: a, to, burst: photo ? 70 : 40, fade: clamp(fade) });
          return fade > 0;
        },
        () => {},
      );
    },
    [play],
  );

  /** `to`: "back" to where the film came from, "finale" into the portrait, or an element of the page. */
  const close = useCallback(
    (to: "back" | "finale" | HTMLElement = "back") => {
      const v = video.current;
      if (!v || phaseRef.current === "idle" || phaseRef.current === "closing") return;
      const wasOpen = phaseRef.current === "open";
      const a = boxOf(v);
      let field: PointField | null = null;
      if (wasOpen && v.readyState >= 2 && !reducedMotion())
        try {
          field = new PointField(innerWidth < 768 ? 170 : 267, innerWidth < 768 ? 96 : 150, innerWidth, innerHeight);
          field.paint("a", v);
        } catch {
          field = null;
        }
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      setPhase("closing");

      const portrait = portraitEl();
      let target: HTMLElement | null = to instanceof HTMLElement ? to : from.current;
      if (to === "finale") {
        window.scrollTo({ top: 0, behavior: "instant" });
        target = portrait;
      } else if (to instanceof HTMLElement) (to.closest("section[id]:not(#projects)") ?? to).scrollIntoView({ behavior: "instant", block: "start" });
      else if (!inView(target) && inView(portrait)) target = portrait;

      const photo = target === portrait ? portrait?.querySelector("img") : null;
      if (photo) document.documentElement.dataset.film = "portrait";
      else delete document.documentElement.dataset.film;

      if (!field) {
        stop.current();
        v.pause();
        window.setTimeout(finish, 320);
        return;
      }
      const landing = inView(target) ? target : null;
      const b: Box = landing ? boxOf(landing) : { x: innerWidth / 2, y: innerHeight / 2, w: 2, h: 2 };
      const color = FILM.chapters[chapterAt(v.currentTime)].color;
      field.paint("b", photo ?? color, photo ? PHOTO_RADIUS / b.w : 0.1);
      const length = to === "finale" ? 1.9 : 1.35;
      if (to !== "finale") v.pause();
      const shards = field;
      animate(
        shards,
        (s) => {
          const k = clamp(s / length);
          shards.draw({ k, time: s, from: a, to: b, burst: 150, stagger: 0.3, tail: photo ? 0 : 1 });
          return k < 1;
        },
        finish,
      );
    },
    [finish],
  );

  const seek = useCallback((t: number) => {
    const v = video.current;
    if (v) v.currentTime = clamp(t, 0, FILM.finale - 0.2);
  }, []);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) play();
    else v.pause();
  }, [play]);

  /** Same instant, other language. The current picture stays on screen while the other file loads. */
  const switchLang = useCallback(
    (next: Locale) => {
      const v = video.current;
      if (!v || next === langRef.current) return;
      const t = v.currentTime;
      const wasPlaying = !v.paused;
      const c = hold.current;
      if (c && v.readyState >= 2) {
        c.width = v.videoWidth;
        c.height = v.videoHeight;
        c.getContext("2d")?.drawImage(v, 0, 0);
        c.hidden = false;
        v.addEventListener("seeked", () => (c.hidden = true), { once: true });
      }
      langRef.current = next;
      setLang(next);
      v.src = filmSrc(next, prefersSmall());
      v.currentTime = t;
      if (wasPlaying) play();
    },
    [play],
  );

  const fullscreen = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (v?.requestFullscreen) void v.requestFullscreen().catch(() => {});
    else v?.webkitEnterFullscreen?.();
  };

  // Ways in: the event, the F key, and #film in the address.
  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<OpenFilm>).detail);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key.toLowerCase() !== "f" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (document.querySelector("dialog[open]")) return;
      openFilm();
    };
    const onHash = () => {
      const m = /^#film(?:=(\d+))?$/.exec(location.hash);
      if (m) openFilm({ t: Math.min(Number(m[1] ?? 0), FILM.finale - 1) });
    };
    window.addEventListener(OPEN_FILM, onOpen);
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    const arrival = window.setTimeout(onHash, 700);
    return () => {
      clearTimeout(arrival);
      window.removeEventListener(OPEN_FILM, onOpen);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
    };
  }, [open]);

  // While the film is up: follow its clock, and keep the page behind from scrolling.
  useEffect(() => {
    const d = dialog.current;
    const v = video.current;
    if (phase === "idle" || !d || !v) return;
    let id = 0;
    let shown = -1;
    const tick = () => {
      const t = v.currentTime;
      timeline.current?.style.setProperty("--t", t.toFixed(3));
      if (Math.floor(t) !== shown) {
        shown = Math.floor(t);
        if (timeText.current) timeText.current.textContent = clock(t);
        timeline.current?.setAttribute("aria-valuenow", String(shown));
        timeline.current?.setAttribute("aria-valuetext", `${clock(t)} · ${f.names[FILM.chapters[chapterAt(t)].id]}`);
      }
      setChapter(chapterAt(t));
      if (phase === "open" && t >= FILM.finale && !scrubbing.current) close("finale");
      id = requestAnimationFrame(tick);
    };
    tick();
    const still = (e: Event) => e.preventDefault();
    d.addEventListener("wheel", still, { passive: false });
    d.addEventListener("touchmove", still, { passive: false });
    return () => {
      cancelAnimationFrame(id);
      d.removeEventListener("wheel", still);
      d.removeEventListener("touchmove", still);
    };
  }, [phase, close, f]);

  useEffect(() => () => stop.current(), []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const v = video.current;
    const onButton = (e.target as HTMLElement).closest("button");
    const actions: Record<string, () => void> = {
      ArrowLeft: () => seek((v?.currentTime ?? 0) - 5),
      ArrowRight: () => seek((v?.currentTime ?? 0) + 5),
      Home: () => seek(0),
      m: () => v && (v.muted = !v.muted),
      l: () => switchLang(langRef.current === "fr" ? "en" : "fr"),
      f: fullscreen,
      ...(onButton ? {} : { " ": toggle }),
    };
    const action = actions[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!action) return;
    e.preventDefault();
    e.stopPropagation();
    action();
  };

  const timeUnder = (e: PointerEvent) => {
    const r = timeline.current!.getBoundingClientRect();
    return clamp((e.clientX - r.left) / r.width) * FILM.duration;
  };

  const current = FILM.chapters[chapter];
  const pageName = (id: (typeof FILM.chapters)[number]["id"]) => f.pageNames[id] ?? f.names[id];
  const { every, cols, rows } = FILM.thumbs;
  const thumb = preview === null ? 0 : Math.min(45, Math.floor(preview / every));

  return (
    <dialog
      ref={dialog}
      aria-label={`${f.title} · ${f.open}`}
      data-phase={phase}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => phaseRef.current !== "idle" && (stop.current(), finish())}
      onKeyDown={onKeyDown}
      // After a mouse click the keyboard goes back to the film, so that Space pauses instead of pressing the last button.
      onClick={(e) => e.detail > 0 && phaseRef.current !== "closing" && dialog.current?.focus({ preventScroll: true })}
      tabIndex={-1}
      className="cinema"
      style={{ "--scene": current.color } as CSSProperties}
    >
      <div className="cinema-bg" onClick={() => close()} />
      <div className="cinema-stage">
        <header className="cinema-ui flex items-center justify-between gap-4">
          <p className="font-display min-w-0 truncate text-xl italic text-white/90 sm:text-2xl">{f.title}</p>
          <div className="flex shrink-0 items-center gap-2">
            <div role="group" aria-label={f.language} className="flex rounded-full border border-white/15 bg-white/5 p-0.5 text-xs">
              {(["fr", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={lang === l}
                  onClick={() => switchLang(l)}
                  className={`h-8 cursor-pointer rounded-full px-3 font-medium uppercase transition-colors ${
                    lang === l ? "bg-white text-black" : "text-white/60 hover:text-white"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => close()} aria-label={f.close} title={`${f.close} (Esc)`} className="cinema-btn">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="cinema-screen">
          <video
            ref={video}
            playsInline
            preload="none"
            muted={muted}
            aria-label={f.description}
            onClick={toggle}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            onError={() => phaseRef.current !== "idle" && setFailed(true)}
          />
          <canvas ref={hold} hidden aria-hidden="true" />
        </div>

        <div className="cinema-ui">
          <div
            ref={timeline}
            role="slider"
            tabIndex={0}
            aria-label={f.seek}
            aria-valuemin={0}
            aria-valuemax={FILM.duration}
            aria-valuenow={0}
            className="cinema-timeline"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              scrubbing.current = true;
              seek(timeUnder(e));
              setPreview(timeUnder(e));
            }}
            onPointerMove={(e) => {
              setPreview(timeUnder(e));
              if (scrubbing.current) seek(timeUnder(e));
            }}
            onPointerUp={(e) => {
              scrubbing.current = false;
              if (e.pointerType !== "mouse") setPreview(null);
            }}
            onPointerCancel={() => {
              scrubbing.current = false;
              setPreview(null);
            }}
            onPointerLeave={() => !scrubbing.current && setPreview(null)}
          >
            {FILM.chapters.map((c, i) => (
              <span
                key={c.id}
                className="cinema-segment"
                style={
                  {
                    left: `${(c.t / FILM.duration) * 100}%`,
                    width: `${((chapterEnd(i) - c.t) / FILM.duration) * 100}%`,
                    "--from": c.t,
                    "--for": chapterEnd(i) - c.t,
                    "--color": c.color,
                  } as CSSProperties
                }
              />
            ))}
            {preview !== null && (
              <span className="cinema-preview" style={{ left: `clamp(100px, ${(preview / FILM.duration) * 100}%, calc(100% - 100px))` }}>
                <span
                  style={{
                    backgroundImage: `url(/film/thumbs-${lang}.webp)`,
                    backgroundPosition: `${((thumb % cols) / (cols - 1)) * 100}% ${(Math.floor(thumb / cols) / (rows - 1)) * 100}%`,
                  }}
                />
                {f.names[FILM.chapters[chapterAt(preview)].id]} · {clock(preview)}
              </span>
            )}
          </div>

          <ol aria-label={f.chapters} className="cinema-chapters">
            {FILM.chapters.map((c, i) => (
              <li
                key={c.id}
                style={{ left: `${(c.t / FILM.duration) * 100}%`, width: `${((chapterEnd(i) - c.t) / FILM.duration) * 100}%`, "--color": c.color } as CSSProperties}
              >
                <button
                  type="button"
                  aria-current={i === chapter ? "step" : undefined}
                  onClick={() => {
                    seek(c.t);
                    play();
                  }}
                >
                  {f.names[c.id]}
                  <span>{clock(c.t)}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={toggle} aria-label={playing ? f.pause : f.play} className="cinema-btn">
              {playing ? <Pause className="size-4 fill-current" aria-hidden="true" /> : <Play className="size-4 fill-current" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => video.current && (video.current.muted = !video.current.muted)}
              aria-label={muted ? f.unmute : f.mute}
              className="cinema-btn"
            >
              {muted ? <VolumeX className="size-4" aria-hidden="true" /> : <Volume2 className="size-4" aria-hidden="true" />}
            </button>
            <p className="ms-1 text-xs tabular-nums text-white/60">
              <span ref={timeText}>0:00</span>
              <span className="max-sm:hidden"> / {clock(FILM.duration)}</span>
            </p>
            <button
              type="button"
              onClick={() => close(document.getElementById(`${current.target}-title`) ?? document.getElementById(current.target) ?? "back")}
              className="group ms-auto inline-flex h-10 min-w-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-[13px] text-white/75 transition-colors hover:border-white/40 hover:text-white"
            >
              <span className="max-sm:hidden">{f.onPage} ·</span>
              <span className="truncate font-medium text-white">{pageName(current.id)}</span>
              <ArrowDownRight className="size-4 shrink-0 text-(--scene) transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
            </button>
            <button type="button" onClick={fullscreen} aria-label={f.fullscreen} title={`${f.fullscreen} (F)`} className="cinema-btn">
              <Maximize className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div ref={points} className="pointer-events-none absolute inset-0" />
      {(blocked || failed) && phase !== "closing" && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center">
          {failed ? (
            <p role="alert" className="max-w-xs rounded-2xl bg-black/70 px-5 py-4 text-sm text-white/85">
              {f.failed}
            </p>
          ) : (
            <button type="button" onClick={play} className="cinema-start">
              <Play className="ms-1 size-9 fill-current" aria-hidden="true" />
              <span className="sr-only">{f.open}</span>
            </button>
          )}
        </div>
      )}
    </dialog>
  );
}

/** "0:34 in the film": a door from a section of the page to its scene. */
export function FilmCue({ id, film }: { id: (typeof FILM.chapters)[number]["id"]; film: Dictionary["film"] }) {
  const t = chapterStart(id) ?? 0;
  return (
    <button
      type="button"
      onClick={(e) => openFilm({ t, from: e.currentTarget })}
      aria-label={`${film.names[id]} · ${clock(t)} ${film.inFilm}`}
      className="group inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 text-xs text-subtle transition-colors hover:border-fg/30 hover:text-fg"
    >
      <Play
        className="size-2.5 fill-current transition-transform group-hover:scale-125"
        style={{ color: FILM.chapters.find((c) => c.id === id)?.color }}
        aria-hidden="true"
      />
      <span className="tabular-nums">{clock(t)}</span>
      <span>{film.inFilm}</span>
    </button>
  );
}
