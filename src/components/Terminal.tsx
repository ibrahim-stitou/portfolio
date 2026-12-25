"use client";

import { Terminal as TerminalIcon } from "lucide-react";
import { type KeyboardEvent as ReactKeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { openFilm } from "@/content/film";
import { site } from "@/content/site";
import type { Dictionary, Locale } from "@/content/types";
import { OPEN_TERMINAL, toggleBlueprint, toggleTheme } from "@/lib/theme";

/* ---------------------------------------------------------------------------------------------
 * A small shell for the portfolio: the same content as the page, reached by typing.
 * Opens with T (or the Konami code, which also runs `deploy`), the command palette, or the hero button.
 * ------------------------------------------------------------------------------------------- */

const STR = {
  fr: {
    welcome: "Bienvenue sur mon portfolio, version ligne de commande.",
    hint: "Tapez help pour voir les commandes, ou essayez :",
    notFound: "commande introuvable",
    didYouMean: "Vouliez-vous dire",
    noSuch: "Aucun dossier de ce nom. Essayez ls.",
    copied: "Adresse copiée dans le presse-papiers.",
    sudo: "recruteur n'est pas dans le fichier sudoers. Cet incident sera signalé. (Essayez sudo hire-me.)",
    hireDenied: "Permission refusée. Il faut les droits root : sudo hire-me",
    hireOk: "Accès accordé. Ouverture de votre messagerie…",
    rm: "rm : refus de supprimer « / » : la production est protégée.",
    vim: "Vous ne pourrez jamais en sortir. Je plaisante : :q",
    cat: "Fichier binaire. Pour le télécharger : cv",
    stopped: "conteneur arrêté. Voir tout : docker ps -a",
    deployTitle: "Pipeline de déploiement",
    deployDone: "Déployé : Ibrahim Stitou → votre équipe (prod)",
    deployNext: "Pour lancer l'onboarding, tapez",
    running: "en cours",
    theme: "Thème changé.",
    blueprint: "Mode plan basculé (B).",
    help: {
      help: "liste des commandes",
      whoami: "qui suis-je",
      about: "le profil (cat about.md)",
      ls: "contenu du portfolio",
      cd: "aller à une section",
      skills: "la stack technique",
      projects: "les projets",
      "docker ps": "les projets, en conteneurs",
      "git log": "le parcours, en commits",
      neofetch: "la fiche système",
      film: "le film de présentation (1 min 31)",
      deploy: "déployer Ibrahim dans votre équipe",
      contact: "me joindre",
      email: "copier mon adresse e-mail",
      cv: "télécharger le CV",
      theme: "clair / sombre",
      blueprint: "mode plan",
      lang: "English version",
      date: "l'heure à Tanger",
      clear: "effacer l'écran (Ctrl+L)",
      exit: "fermer (Échap)",
    },
  },
  en: {
    welcome: "Welcome to my portfolio, command-line edition.",
    hint: "Type help for the commands, or try:",
    notFound: "command not found",
    didYouMean: "Did you mean",
    noSuch: "No such directory. Try ls.",
    copied: "Address copied to the clipboard.",
    sudo: "recruiter is not in the sudoers file. This incident will be reported. (Try sudo hire-me.)",
    hireDenied: "Permission denied. You need root: sudo hire-me",
    hireOk: "Access granted. Opening your mail client…",
    rm: "rm: refusing to remove '/': production is protected.",
    vim: "You will never get out. Just kidding: :q",
    cat: "Binary file. To download it: cv",
    stopped: "stopped container. Show all: docker ps -a",
    deployTitle: "Deployment pipeline",
    deployDone: "Deployed: Ibrahim Stitou → your team (prod)",
    deployNext: "To start the onboarding, type",
    running: "running",
    theme: "Theme switched.",
    blueprint: "Blueprint mode toggled (B).",
    help: {
      help: "list the commands",
      whoami: "who am I",
      about: "the profile (cat about.md)",
      ls: "what is in the portfolio",
      cd: "go to a section",
      skills: "the tech stack",
      projects: "the projects",
      "docker ps": "the projects, as containers",
      "git log": "the journey, as commits",
      neofetch: "the system card",
      film: "the presentation film (1 min 31 s)",
      deploy: "deploy Ibrahim to your team",
      contact: "reach me",
      email: "copy my e-mail address",
      cv: "download the résumé",
      theme: "light / dark",
      blueprint: "blueprint mode",
      lang: "version française",
      date: "the time in Tangier",
      clear: "clear the screen (Ctrl+L)",
      exit: "close (Esc)",
    },
  },
} satisfies Record<Locale, unknown>;

/** `cd` targets: folder name → element id on the page. */
const DIRS: Record<string, string> = {
  about: "about",
  skills: "skills",
  pipeline: "pipeline",
  experience: "experience",
  projects: "projects",
  architecture: "architecture",
  evolution: "evolution",
  journey: "education",
  contact: "contact",
};
const PROJECT_TARGETS: Record<string, string> = { logiflow: "logiflow-title", "ges-cars": "ges-title", evolution: "evolution" };
const COMMANDS = [
  "help", "whoami", "about", "ls", "cd", "open", "cat", "skills", "projects", "docker", "git", "neofetch", "film",
  "deploy", "contact", "email", "cv", "theme", "blueprint", "lang", "date", "echo", "clear", "exit", "sudo", "history",
];
const SUGGESTIONS = ["help", "film", "neofetch", "deploy", "docker ps", "git log"];
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

/** Repository creation dates, the closest thing to a container start time. */
const STARTED = { logiflow: "2026-08-16", ges: "2026-04-04", evolution: "2024-07-01" };

type Line = { id: number; node: ReactNode };

/* Fixed terminal palette: a terminal stays dark in both themes. */
const c = {
  dim: "text-[#71717a]",
  acc: "text-[#8fa8ff]",
  ok: "text-[#4ade80]",
  warn: "text-[#facc15]",
  err: "text-[#f87171]",
  pink: "text-[#f472b6]",
  fg: "text-[#e4e4e7]",
};

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0");
}

function monthsSince(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return Math.max(0, (now.getFullYear() - d.getFullYear()) * 12 + now.getMonth() - d.getMonth());
}

function ago(iso: string) {
  const m = monthsSince(iso);
  return m >= 24 ? `${Math.floor(m / 12)} years` : m >= 1 ? `${m} month${m > 1 ? "s" : ""}` : "a few days";
}

function distance(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

const pad = (s: string, n: number) => s + " ".repeat(Math.max(1, n - s.length));

export function Terminal({ dict }: { dict: Dictionary }) {
  const t = STR[dict.locale];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const execRef = useRef<(cmd: string) => void>(() => {});

  const bannerShown = useRef(false);
  /** Appends lines; returns the id of the first one, so it can be replaced later. */
  const print = (...nodes: ReactNode[]) => {
    const items = nodes.map((node) => ({ id: nextId.current++, node }));
    setLines((prev) => [...prev, ...items]);
    return items[0]?.id ?? -1;
  };
  const replace = (id: number, node: ReactNode) => setLines((prev) => prev.map((l) => (l.id === id ? { id, node } : l)));
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const close = () => dialogRef.current?.close();

  const Run = ({ cmd, children }: { cmd: string; children?: ReactNode }) => (
    <button
      type="button"
      onClick={() => execRef.current(cmd)}
      className="underline decoration-[#3f3f46] underline-offset-4 transition-colors hover:text-white hover:decoration-[#8fa8ff]"
    >
      {children ?? cmd}
    </button>
  );

  const go = (id: string) => {
    close();
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const banner = () =>
    print(
      <pre className={`${c.acc} text-[12px] leading-none`} aria-hidden="true">
        {"██╗███████╗\n██║██╔════╝\n██║███████╗\n██║╚════██║\n██║███████║\n╚═╝╚══════╝"}
      </pre>,
      <p className="mt-2">{t.welcome}</p>,
      <p className={c.dim}>
        {t.hint}{" "}
        {SUGGESTIONS.map((s, i) => (
          <span key={s}>
            {i > 0 && <span className={c.dim}> · </span>}
            <span className={c.fg}>
              <Run cmd={s} />
            </span>
          </span>
        ))}
      </p>,
      <p>&nbsp;</p>,
    );

  const deploy = () => {
    setBusy(true);
    const steps = dict.pipeline.steps;
    print(
      <p>
        <span className={c.dim}>→</span> {t.deployTitle} <span className={c.acc}>#2027</span>{" "}
        <span className={c.dim}>
          · main · {steps.length} stages · --env=your-team
        </span>
      </p>,
    );
    let at = 300;
    steps.forEach((s, i) => {
      later(at, () => {
        const label = `[${i + 1}/${steps.length}] ${pad(s.name, 9)}`;
        const lineId = print(
          <p>
            <span className={c.warn}>◌</span> {label}
            <span className={`${c.dim} animate-pulse`}>{t.running}…</span>
          </p>,
        );
        later(420 + i * 60, () =>
          replace(
            lineId,
            <p>
              <span className={c.ok}>✓</span> {label}
              <span className={c.dim}>{(0.4 + ((i * 7) % 10) / 10).toFixed(1)}s  </span>
              <span className={c.dim}>{s.tools.slice(0, 3).join(", ")}</span>
            </p>,
          ),
        );
      });
      at += 520 + i * 60;
    });
    later(at + 200, () => {
      print(
        <p>&nbsp;</p>,
        <p className={c.ok}>
          {"█".repeat(28)} <span className={c.fg}>100%</span>
        </p>,
        <p className="mt-1 font-semibold text-white">🚀 {t.deployDone}</p>,
        <p className={c.dim}>
          {"   "}
          {dict.hero.availability}
        </p>,
        <p className={c.dim}>
          {"   "}
          {t.deployNext}{" "}
          <span className={c.fg}>
            <Run cmd="contact" />
          </span>
        </p>,
        <p>&nbsp;</p>,
      );
      setBusy(false);
    });
  };

  const exec = (raw: string) => {
    const cmd = raw.trim();
    print(
      <p>
        <span className={c.ok}>ibrahim@portfolio</span>
        <span className={c.dim}>:</span>
        <span className={c.acc}>~</span>
        <span className={c.dim}>$</span> {cmd}
      </p>,
    );
    if (!cmd) return;
    history.current = [cmd, ...history.current.filter((h) => h !== cmd)].slice(0, 50);
    cursor.current = -1;

    const [name, ...args] = cmd.split(/\s+/);
    const arg = args.join(" ");
    const lower = name.toLowerCase();

    switch (lower) {
      case "help": {
        print(
          ...Object.entries(t.help).map(([k, v]) => (
            <p key={k}>
              <span className={c.fg}>
                <Run cmd={k === "cd" ? "ls" : k}>{k === "cd" ? "cd <section>" : k}</Run>
              </span>
              <span className={c.dim}>
                {" ".repeat(Math.max(1, 15 - (k === "cd" ? 12 : k.length)))}
                {v}
              </span>
            </p>
          )),
        );
        return;
      }
      case "whoami":
        print(
          <p className="text-white">{site.name}</p>,
          <p className={c.dim}>{dict.hero.roles.join(" · ")}</p>,
        );
        return;
      case "about":
        return exec("cat about.md");
      case "cat": {
        if (arg === "about.md" || arg === "") {
          print(...dict.about.paragraphs.map((p) => <p className="mb-2 max-w-[64ch]">{p}</p>));
        } else if (arg === "contact.md") return exec("contact");
        else if (arg === "film.mp4") return exec("film");
        else if (arg === "cv.pdf") print(<p className={c.warn}>{t.cat}</p>);
        else print(<p className={c.err}>cat: {arg}: No such file or directory</p>);
        return;
      }
      case "ls": {
        if (arg.replace(/\/$/, "") === "projects") return exec("projects");
        const entries = ["about.md", ...Object.keys(DIRS).filter((d) => d !== "about" && d !== "contact"), "contact.md", "cv.pdf", "film.mp4"];
        print(
          <p className="flex flex-wrap gap-x-4">
            {entries.map((e) => {
              const isDir = !e.includes(".");
              const run = isDir ? `cd ${e}` : e === "cv.pdf" ? "cv" : e === "film.mp4" ? "film" : `cat ${e}`;
              return (
                <span key={e} className={isDir ? `${c.acc} font-semibold` : c.fg}>
                  <Run cmd={run}>{isDir ? `${e}/` : e}</Run>
                </span>
              );
            })}
          </p>,
        );
        return;
      }
      case "cd": {
        const target = arg.replace(/\/$/, "").toLowerCase();
        if (!target || target === "~" || target === ".." || target === "/") return go("top");
        if (DIRS[target]) return go(DIRS[target]);
        if (target === "education") return go("education");
        print(<p className={c.err}>cd: {arg}: {t.noSuch}</p>);
        return;
      }
      case "open": {
        const target = arg.toLowerCase().replace(/^ges$/, "ges-cars");
        if (PROJECT_TARGETS[target]) return go(PROJECT_TARGETS[target]);
        print(<p className={c.err}>open: {arg || "?"}: {t.noSuch}</p>);
        return;
      }
      case "skills":
        print(
          ...dict.skills.groups.map((g) => (
            <p key={g.id} className="flex gap-3">
              <span className={`${c.acc} w-[9ch] shrink-0`}>{g.id}/</span>
              <span>{g.items.join(" · ")}</span>
            </p>
          )),
        );
        return;
      case "projects": {
        const list = [
          ...dict.projects.items.map((p) => ({ id: p.id === "ges" ? "ges-cars" : p.id, title: p.title, kicker: p.kicker })),
          { id: "evolution", title: dict.evolution.title, kicker: dict.evolution.kicker },
        ];
        print(
          ...list.map((p) => (
            <p key={p.id}>
              <span className={`${c.acc} font-semibold`}>
                <Run cmd={`open ${p.id}`}>{pad(`${p.id}/`, 12)}</Run>
              </span>
              <span className="text-white">{p.title}</span> <span className={c.dim}>· {p.kicker}</span>
            </p>
          )),
        );
        return;
      }
      case "docker": {
        if (args[0] !== "ps") {
          print(<p className={c.dim}>Usage: docker ps [-a]</p>);
          return;
        }
        const all = args.includes("-a");
        const rows = [
          { name: "logiflow", image: "logiflow/platform:latest", status: `Up ${ago(STARTED.logiflow)}`, ports: "443->8080/tcp" },
          { name: "ges-cars", image: "ges-cars/api:latest", status: `Up ${ago(STARTED.ges)}`, ports: "443->8000/tcp" },
          ...(all
            ? [{ name: "evolution", image: "evolution/app:2024", status: `Exited (0) ${ago(STARTED.evolution)} ago`, ports: "" }]
            : []),
        ];
        print(
          <pre className={c.dim}>
            {pad("CONTAINER ID", 15) + pad("IMAGE", 27) + pad("STATUS", 24) + pad("PORTS", 16) + "NAMES"}
          </pre>,
          ...rows.map((r) => (
            <pre key={r.name}>
              <span className={c.dim}>{pad((hash(r.name) + hash(r.image)).slice(0, 12), 15)}</span>
              {pad(r.image, 27)}
              <span className={r.status.startsWith("Up") ? c.ok : c.warn}>{pad(r.status, 24)}</span>
              <span className={c.dim}>{pad(r.ports, 16)}</span>
              <span className={c.acc}>
                <Run cmd={`open ${r.name}`}>{r.name}</Run>
              </span>
            </pre>
          )),
        );
        if (!all)
          print(
            <p className={c.dim}>
              + 1 {t.stopped.split("docker ps -a")[0]}
              <span className={c.fg}>
                <Run cmd="docker ps -a" />
              </span>
            </p>,
          );
        return;
      }
      case "git": {
        if (args[0] !== "log") {
          print(<p className={c.dim}>Usage: git log</p>);
          return;
        }
        const head = dict.locale === "fr" ? "feat: ouvert à un stage PFE" : "feat: open to a PFE internship";
        const commits = [
          { msg: head, meta: dict.hero.availability, head: true },
          ...dict.experience.items.map((e) => ({ msg: `feat(work): ${e.role} @ ${e.company}`, meta: e.period, head: false })),
          ...dict.education.degrees.map((d) => ({ msg: `docs(edu): ${d.title}`, meta: `${d.school} · ${d.period}`, head: false })),
          { msg: "chore(2024): ship Evolution", meta: dict.evolution.kicker, head: false },
        ];
        print(
          ...commits.map((cm, i) => (
            <p key={i} className="flex gap-2">
              <span className={c.pink}>*</span>
              <span className="min-w-0">
                <span className={c.warn}>{hash(cm.msg).slice(0, 7)}</span>{" "}
                {cm.head && (
                  <span className={c.acc}>
                    (<span className={c.ok}>HEAD</span> → main){" "}
                  </span>
                )}
                <span className="text-white">{cm.msg}</span>
                <span className={`${c.dim} block`}>{cm.meta}</span>
              </span>
            </p>
          )),
        );
        return;
      }
      case "neofetch": {
        const rows: [string, string][] = [
          ["OS", `${dict.education.degrees[0].title}`],
          ["Host", dict.hero.location],
          ["Uptime", `${dict.about.facts[0].value} ${dict.about.facts[0].label}`],
          ["Shell", dict.hero.roles.join(" · ")],
          ["Stack", "Java · Spring Boot · Angular · Python · AWS · Terraform"],
          ["Langs", dict.education.languages.map((l) => l.name).join(" · ")],
          ["Status", dict.hero.availability],
        ];
        print(
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <pre className={`${c.acc} text-[12px] leading-none`} aria-hidden="true">
              {"██╗███████╗\n██║██╔════╝\n██║███████╗\n██║╚════██║\n██║███████║\n╚═╝╚══════╝"}
            </pre>
            <div className="min-w-0 flex-1">
              <p>
                <span className={`${c.ok} font-semibold`}>ibrahim</span>@<span className={`${c.ok} font-semibold`}>portfolio</span>
              </p>
              <p className={c.dim}>{"─".repeat(17)}</p>
              {rows.map(([k, v]) => (
                <p key={k}>
                  <span className={`${c.acc} font-semibold`}>{k}</span>: {v}
                </p>
              ))}
              <p className="mt-2 flex gap-0">
                {["#f87171", "#facc15", "#4ade80", "#8fa8ff", "#f472b6", "#22d3ee", "#e4e4e7"].map((col) => (
                  <span key={col} className="inline-block h-3.5 w-6" style={{ background: col }} />
                ))}
              </p>
            </div>
          </div>,
        );
        return;
      }
      case "film":
      case "play":
      case "mpv":
      case "vlc":
        close();
        openFilm();
        return;
      case "deploy":
      case "./deploy.sh":
        return deploy();
      case "contact":
        print(
          <p>
            <span className={c.acc}>{pad("email", 10)}</span>
            <a className="underline decoration-[#3f3f46] underline-offset-4 hover:text-white" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </p>,
          <p>
            <span className={c.acc}>{pad("phone", 10)}</span>
            <a className="hover:text-white" href={site.phoneHref}>
              {site.phone}
            </a>
          </p>,
          <p>
            <span className={c.acc}>{pad("linkedin", 10)}</span>
            <a className="hover:text-white" href={site.linkedin} target="_blank" rel="noopener noreferrer">
              linkedin.com/in/ibrahimstitou
            </a>
          </p>,
          <p>
            <span className={c.acc}>{pad("github", 10)}</span>
            <a className="hover:text-white" href={site.github} target="_blank" rel="noopener noreferrer">
              github.com/ibrahim-stitou
            </a>
          </p>,
          <p className={c.dim}>{dict.contact.availability}</p>,
        );
        return;
      case "email":
        void navigator.clipboard?.writeText(site.email).catch(() => {});
        print(
          <p>
            <span className={c.ok}>✓</span> {t.copied} <span className={c.dim}>({site.email})</span>
          </p>,
        );
        return;
      case "cv": {
        const a = document.createElement("a");
        a.href = dict.hero.cvHref;
        a.download = "";
        a.click();
        print(
          <p>
            <span className={c.ok}>✓</span> {dict.hero.cv} <span className={c.dim}>({dict.hero.cvHref.split("/").pop()})</span>
          </p>,
        );
        return;
      }
      case "theme":
        toggleTheme();
        print(<p className={c.dim}>{t.theme}</p>);
        return;
      case "blueprint":
        toggleBlueprint();
        print(<p className={c.dim}>{t.blueprint}</p>);
        return;
      case "lang":
        window.location.assign(dict.locale === "fr" ? "/en/" : "/");
        return;
      case "date":
        print(
          <p>
            {new Intl.DateTimeFormat(dict.locale === "fr" ? "fr-FR" : "en-GB", {
              dateStyle: "full",
              timeStyle: "medium",
              timeZone: "Africa/Casablanca",
            }).format(new Date())}{" "}
            <span className={c.dim}>(Tanger)</span>
          </p>,
        );
        return;
      case "echo":
        print(<p>{arg}</p>);
        return;
      case "history":
        print(
          ...[...history.current].reverse().map((h, i) => (
            <p key={i}>
              <span className={c.dim}>{String(i + 1).padStart(4)}  </span>
              {h}
            </p>
          )),
        );
        return;
      case "clear":
        setLines([]);
        return;
      case "exit":
        close();
        return;
      case "hire-me":
      case "hire":
        print(<p className={c.err}>{t.hireDenied}</p>);
        return;
      case "sudo": {
        if (/^hire(-me)?\b/.test(arg)) {
          print(<p className={c.dim}>[sudo] password for recruiter: ********</p>);
          setBusy(true);
          later(700, () => {
            print(
              <p>
                <span className={c.ok}>✓</span> {t.hireOk}
              </p>,
            );
            setBusy(false);
            const subject = dict.locale === "fr" ? "Proposition de stage PFE" : "PFE internship opportunity";
            later(500, () => window.location.assign(`mailto:${site.email}?subject=${encodeURIComponent(subject)}`));
          });
          return;
        }
        if (/^rm\b/.test(arg)) {
          print(<p className={c.err}>{t.rm}</p>);
          return;
        }
        print(<p className={c.err}>{t.sudo}</p>);
        return;
      }
      case "rm":
        print(<p className={c.err}>{t.rm}</p>);
        return;
      case "vim":
      case "vi":
      case "nano":
      case "emacs":
        print(<p className={c.warn}>{t.vim}</p>);
        return;
      default: {
        const best = COMMANDS.map((k) => [k, distance(lower, k)] as const).sort((a, b) => a[1] - b[1])[0];
        print(
          <p>
            <span className={c.err}>zsh: {t.notFound}:</span> {name}
            {best && best[1] <= 2 && (
              <span className={c.dim}>
                {" "}
                · {t.didYouMean}{" "}
                <span className={c.fg}>
                  <Run cmd={best[0]} />
                </span>{" "}
                ?
              </span>
            )}
          </p>,
        );
      }
    }
  };
  execRef.current = exec;

  /** Tab completion over commands, then over `cd` / `open` arguments. */
  const complete = () => {
    const parts = input.split(/\s+/);
    if (parts.length <= 1) {
      const options = [...new Set([...COMMANDS, "docker ps", "git log"])].filter((k) => k.startsWith(parts[0].toLowerCase()));
      if (options.length === 1) setInput(`${options[0]} `);
      else if (options.length > 1) print(<p className={c.dim}>{options.join("   ")}</p>);
      return;
    }
    const pool = parts[0] === "cd" ? Object.keys(DIRS) : parts[0] === "open" ? Object.keys(PROJECT_TARGETS) : [];
    const last = parts[parts.length - 1].toLowerCase();
    const options = pool.filter((k) => k.startsWith(last));
    if (options.length === 1) setInput([...parts.slice(0, -1), options[0]].join(" "));
    else if (options.length > 1) print(<p className={c.dim}>{options.join("   ")}</p>);
  };

  // Open from anywhere: T key, the palette / hero event, or the Konami code (which also deploys).
  useEffect(() => {
    let konami = 0;
    const open = (thenRun?: string) => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (!dialog.open) {
        dialog.showModal();
        if (!bannerShown.current) {
          bannerShown.current = true;
          banner();
        }
      }
      window.setTimeout(() => {
        inputRef.current?.focus();
        if (thenRun) execRef.current(thenRun);
      }, 30);
    };
    const onOpen = () => open();
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable='true']");
      if (typing || e.ctrlKey || e.metaKey || e.altKey || dialogRef.current?.open) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      konami = key === KONAMI[konami] ? konami + 1 : key === KONAMI[0] ? 1 : 0;
      if (konami === KONAMI.length) {
        konami = 0;
        toggleBlueprint(); // the code's "b" just toggled blueprint mode: undo it
        open("deploy");
        return;
      }
      if (e.key === "t" || e.key === "T" || e.key === "`") {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener(OPEN_TERMINAL, onOpen);
    window.addEventListener("keydown", onKey);
    const pending = timers.current;
    return () => {
      window.removeEventListener(OPEN_TERMINAL, onOpen);
      window.removeEventListener("keydown", onKey);
      pending.forEach(clearTimeout);
    };
    // banner reads the current dictionary; the listeners only need to be attached once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the prompt in view as output grows.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(cursor.current + 1, history.current.length - 1);
      if (next >= 0) {
        cursor.current = next;
        setInput(history.current[next]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = cursor.current - 1;
      cursor.current = Math.max(-1, next);
      setInput(next >= 0 ? history.current[next] : "");
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key.toLowerCase() === "c" && !window.getSelection()?.toString()) {
      e.preventDefault();
      timers.current.forEach(clearTimeout);
      timers.current = [];
      setBusy(false);
      print(
        <p>
          <span className={c.dim}>$</span> {input}
          <span className={c.err}>^C</span>
        </p>,
      );
      setInput("");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Terminal"
      onClick={(e) => e.target === e.currentTarget && close()}
      className="term m-auto h-[min(600px,82vh)] w-[min(780px,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-2xl border border-white/10 bg-[#0b0c0f]/95 p-0 text-[#d4d4d8] shadow-2xl shadow-black/60 backdrop-blur-xl"
    >
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center gap-2 border-b border-white/[0.07] px-4 py-2.5">
          <button type="button" onClick={close} aria-label={dict.ui.close} className="group flex gap-1.5">
            <span className="grid size-3 place-items-center rounded-full bg-[#ff5f57] text-[8px] leading-none text-black/0 group-hover:text-black/60">
              ×
            </span>
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </button>
          <p className="flex-1 text-center font-mono text-xs text-[#71717a]">ibrahim@portfolio: ~ — zsh</p>
          <kbd className="rounded border border-white/10 px-1.5 font-mono text-[10px] text-[#71717a]">esc</kbd>
        </header>

        <div
          ref={scrollRef}
          onClick={() => window.getSelection()?.toString() || inputRef.current?.focus()}
          className="term-body min-h-0 flex-1 overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-relaxed sm:text-[13px]"
        >
          <div role="log" aria-live="polite" className="whitespace-pre-wrap break-words [&_pre]:whitespace-pre [&_pre]:font-mono">
            {lines.map((l) => (
              <div key={l.id} className="term-line">
                {l.node}
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (busy) return;
              exec(input);
              setInput("");
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="term-input" className="shrink-0">
              <span className={c.ok}>ibrahim@portfolio</span>
              <span className={c.dim}>:</span>
              <span className={c.acc}>~</span>
              <span className={c.dim}>$</span>
            </label>
            <input
              id="term-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              readOnly={busy}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              className="min-w-0 flex-1 bg-transparent text-white caret-[#8fa8ff] outline-none read-only:caret-transparent"
            />
          </form>
        </div>
      </div>
    </dialog>
  );
}

/** Hero shortcut: a prompt-shaped button that opens the terminal. */
export function TerminalButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_TERMINAL))}
      className="group inline-flex items-center gap-2 rounded-lg border border-dashed border-border px-2.5 py-1 font-mono text-xs text-subtle transition-colors hover:border-accent/60 hover:text-fg"
    >
      <TerminalIcon className="size-3.5" aria-hidden="true" />
      <span>
        <span className="text-accent">~$</span> {label}
        <span className="term-caret ms-0.5 inline-block h-3 w-[6px] translate-y-0.5 bg-current" aria-hidden="true" />
      </span>
      <kbd className="rounded border border-border px-1 text-[10px]">T</kbd>
    </button>
  );
}
