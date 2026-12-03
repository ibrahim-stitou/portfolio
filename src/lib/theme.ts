type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

function applyNextTheme() {
  const root = document.documentElement;
  const next = root.classList.contains("dark") ? "light" : "dark";
  root.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* storage unavailable: theme still switches for this visit */
  }
}

/**
 * Flips the light/dark theme and remembers it. Where the View Transitions API exists,
 * the new theme spreads in a circle from `origin` (the click point); otherwise it switches instantly.
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const doc = document as ViewTransitionDocument;
  if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    applyNextTheme();
    return;
  }
  const x = origin?.x ?? window.innerWidth - 40;
  const y = origin?.y ?? 28;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  doc
    .startViewTransition(applyNextTheme)
    .ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
}

/** Blueprint mode: the whole page redrawn as a technical drawing (toggled with B or the palette). */
export function toggleBlueprint() {
  document.documentElement.classList.toggle("blueprint");
}

/** Event the header button dispatches to open the command palette. */
export const OPEN_PALETTE = "open-command-palette";

/** Event that opens the terminal (hero button, command palette). */
export const OPEN_TERMINAL = "open-terminal";
