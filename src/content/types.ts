import type { ChapterId } from "./film";

export type Locale = "fr" | "en";

export interface Link {
  label: string;
  href: string;
}

export interface Shot {
  src: string;
  alt: string;
  /** Tall images (diagrams, long pages) are cropped from the top in thumbnails. */
  tall?: boolean;
}

export interface Project {
  id: string;
  title: string;
  kicker: string;
  summary: string;
  highlights: string[];
  stack: string[];
  repos: Link[];
  /** Optional link to the running application. */
  live?: Link;
  shots: Shot[];
  /** Optional looping demo shown above the screenshots (muted, autoplay). `sound`: it has a soundtrack worth offering. */
  demo?: { src: string; poster: string; label: string; sound?: boolean };
}

export interface SkillGroup {
  id: "backend" | "frontend" | "data" | "ai" | "devops" | "security" | "tools";
  title: string;
  items: string[];
}

export type ArchNodeId =
  | "users"
  | "caddy"
  | "frontend"
  | "backend"
  | "keycloak"
  | "ai"
  | "postgres"
  | "groq"
  | "osrm"
  | "route53"
  | "s3"
  | "ssm"
  | "github";

export interface Dictionary {
  locale: Locale;
  meta: { title: string; description: string; ogAlt: string };
  nav: { about: string; skills: string; experience: string; projects: string; education: string; contact: string };
  ui: {
    skipToContent: string;
    switchLang: string;
    toggleTheme: string;
    openMenu: string;
    closeMenu: string;
    viewCode: string;
    screenshots: string;
    close: string;
    previous: string;
    next: string;
    copyEmail: string;
    copied: string;
    backToTop: string;
    builtWith: string;
    localTime: string;
    paletteOpen: string;
    palettePlaceholder: string;
    paletteEmpty: string;
    paletteNav: string;
    paletteActions: string;
    paletteLinks: string;
    blueprint: string;
    blueprintHint: string;
    lastPush: string;
    playWithSound: string;
  };
  hero: {
    greeting: string;
    roles: string[];
    pitch: string;
    location: string;
    availability: string;
    cv: string;
    cvHref: string;
    cvAlt: string;
    cvAltHref: string;
    contact: string;
  };
  film: {
    title: string;
    description: string;
    /** Label on the portrait, before and after a first viewing. */
    watch: string;
    again: string;
    open: string;
    /** Follows a timecode: "0:34 in the film". */
    inFilm: string;
    onPage: string;
    play: string;
    pause: string;
    mute: string;
    unmute: string;
    fullscreen: string;
    close: string;
    seek: string;
    chapters: string;
    language: string;
    failed: string;
    names: Record<ChapterId, string>;
    /** Where the page calls the same thing by another name. */
    pageNames: Partial<Record<ChapterId, string>>;
  };
  about: { title: string; photoAlt: string; paragraphs: string[]; facts: { value: string; label: string }[] };
  skills: { title: string; intro: string; groups: SkillGroup[] };
  pipeline: {
    title: string;
    intro: string;
    caption: string;
    steps: { name: string; desc: string; tools: string[] }[];
  };
  architecture: {
    title: string;
    intro: string;
    hint: string;
    flow: string;
    control: string;
    aws: string;
    ec2: string;
    nodes: Record<ArchNodeId, { label?: string; desc: string }>;
  };
  evolution: {
    title: string;
    kicker: string;
    summary: string;
    player: { label: string; chapters: string; speed: string; watch: string; length: string };
    chapters: { t: number; label: string }[];
    modules: { id: "calories" | "exercises" | "store"; title: string; tagline: string; features: string[]; chapter: number }[];
    stats: { value: string; label: string }[];
    stack: string[];
    repoLabel: string;
    then: {
      title: string;
      intro: string;
      from: { year: string; label: string; items: string[] };
      to: { year: string; label: string; items: string[] };
    };
  };
  journey: {
    main: string;
    work: string;
    head: string;
    headTitle: string;
    headDesc: string;
    cta: string;
    fork: string;
    merge: string;
  };
  experience: {
    title: string;
    items: {
      role: string;
      company: string;
      place: string;
      period: string;
      note: string;
      bullets: string[];
      tags: string[];
    }[];
  };
  projects: { title: string; intro: string; items: Project[] };
  education: {
    title: string;
    degrees: { title: string; school: string; period: string; detail?: string }[];
    certTitle: string;
    certs: { title: string; issuer: string; date: string }[];
    langTitle: string;
    languages: { name: string; level: string }[];
  };
  contact: { title: string; lead: string; availability: string; closing: string };
}
