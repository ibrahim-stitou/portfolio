/** Flips the light/dark class on <html> and remembers the choice. */
export function toggleTheme() {
  const root = document.documentElement;
  const next = root.classList.contains("dark") ? "light" : "dark";
  root.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* storage unavailable: theme still switches for this visit */
  }
}

/** Event the header button dispatches to open the command palette. */
export const OPEN_PALETTE = "open-command-palette";
