/** The presentation film: timings and links to the page, shared by both languages (labels live in the dictionaries). */
export const FILM = {
  duration: 91,
  /** From here the film fades out: its last picture is poured back into the portrait. */
  finale: 89.6,
  /** Preview sprite: one picture every 2 seconds, 8 per row. */
  thumbs: { every: 2, cols: 8, rows: 6 },
  uploaded: "2026-12-25",
  /** `target`: id of the matching element on the page. `color`: light of that scene in the film. */
  chapters: [
    { id: "portrait", t: 0, target: "about", color: "#a78bfa" },
    { id: "studies", t: 22, target: "education", color: "#60a5fa" },
    { id: "work", t: 34, target: "experience", color: "#fbbf24" },
    { id: "tools", t: 44, target: "skills", color: "#22d3ee" },
    { id: "evolution", t: 50, target: "evolution", color: "#fb7185" },
    { id: "ges", t: 56, target: "ges-title", color: "#22d3ee" },
    { id: "logiflow", t: 62, target: "logiflow-title", color: "#34d399" },
    { id: "atlas", t: 70, target: "atlas-title", color: "#ff8a5c" },
    { id: "khwarizm", t: 76, target: "khwarizm-title", color: "#60a5fa" },
    { id: "next", t: 82, target: "contact", color: "#a78bfa" },
  ],
} as const;

export type ChapterId = (typeof FILM.chapters)[number]["id"];

export const filmSrc = (lang: "fr" | "en", small = false) => `/film/ibrahim-stitou-${lang}-${small ? "720p" : "1080p60"}.mp4`;
export const chapterStart = (id: string) => FILM.chapters.find((c) => c.id === id)?.t;
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Opens the film from anywhere: `t` where to start, `from` the element it springs out of (and returns to). */
export const OPEN_FILM = "open-film";
export interface OpenFilm {
  t?: number;
  from?: HTMLElement | null;
}
export const openFilm = (detail: OpenFilm = {}) => window.dispatchEvent(new CustomEvent<OpenFilm>(OPEN_FILM, { detail }));
/** Fired on <window> when the points have settled back into the portrait. */
export const FILM_BACK = "film-back";
