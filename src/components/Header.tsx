"use client";

import { ArrowUp, Menu, Moon, Search, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/content/types";
import { OPEN_PALETTE, toggleTheme } from "@/lib/theme";

const SECTIONS = ["about", "skills", "experience", "projects", "education", "contact"] as const;

export function Header({ dict }: { dict: Pick<Dictionary, "locale" | "nav" | "ui"> }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const otherHref = dict.locale === "fr" ? "/en/" : "/";
  const otherCode = dict.locale === "fr" ? "EN" : "FR";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of SECTIONS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
        <nav className="mx-auto flex h-14 max-w-[56rem] items-center justify-between gap-4 px-6" aria-label="Main">
          <a href="#top" className="font-display text-2xl leading-none" aria-label={dict.ui.backToTop}>
            IS
          </a>

          <ul className="hidden items-center gap-6 md:flex">
            {SECTIONS.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "true" : undefined}
                  className={`text-[13px] transition-colors hover:text-fg ${
                    active === id ? "font-medium text-fg" : "text-subtle"
                  }`}
                >
                  {dict.nav[id]}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
            <span aria-hidden="true" className="me-2 hidden h-4 w-px bg-border md:block" />
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE))}
              aria-label={dict.ui.paletteOpen}
              title={dict.ui.paletteOpen}
              aria-keyshortcuts="Control+K Meta+K"
              className="flex h-8 items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-2 text-subtle transition-colors hover:border-fg/30 hover:text-fg"
            >
              <Search className="size-3.5" aria-hidden="true" />
              <kbd className="hidden text-[11px] sm:inline">Ctrl K</kbd>
            </button>
            <a
              href={otherHref}
              hrefLang={otherCode.toLowerCase()}
              lang={otherCode.toLowerCase()}
              aria-label={dict.ui.switchLang}
              title={dict.ui.switchLang}
              className="rounded-lg px-2 py-1.5 text-xs text-subtle transition-colors hover:text-fg"
            >
              <span className="text-fg">{dict.locale.toUpperCase()}</span> / {otherCode}
            </a>
            <ThemeToggle label={dict.ui.toggleTheme} />
            <button
              type="button"
              className="grid size-9 place-items-center rounded-lg text-subtle hover:text-fg md:hidden"
              aria-label={open ? dict.ui.closeMenu : dict.ui.openMenu}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        {open && (
          <ul id="mobile-nav" className="border-t border-border px-6 pb-4 pt-2 md:hidden">
            {SECTIONS.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base text-muted hover:text-fg"
                >
                  {dict.nav[id]}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      <a
        href="#top"
        aria-label={dict.ui.backToTop}
        title={dict.ui.backToTop}
        tabIndex={scrolled ? 0 : -1}
        className={`fixed bottom-6 end-6 z-30 grid size-11 place-items-center rounded-xl border border-border bg-surface/90 text-muted backdrop-blur transition-all hover:text-fg ${
          scrolled ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <ArrowUp className="size-4" aria-hidden="true" />
      </a>
    </>
  );
}

function ThemeToggle({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
      aria-label={label}
      title={label}
      className="grid size-9 place-items-center rounded-lg text-subtle transition-colors hover:text-fg"
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </button>
  );
}
