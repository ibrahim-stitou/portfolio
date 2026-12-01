"use client";

import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/content/types";

const SECTIONS = ["about", "skills", "experience", "projects", "education", "contact"] as const;

export function Header({ dict }: { dict: Pick<Dictionary, "locale" | "nav" | "ui"> }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const otherHref = dict.locale === "fr" ? "/en/" : "/";
  const otherCode = dict.locale === "fr" ? "EN" : "FR";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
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
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || open ? "border-b border-border bg-bg/85 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8" aria-label="Main">
        <a href="#top" className="font-mono text-sm font-semibold tracking-tight" aria-label={dict.ui.backToTop}>
          <span className="text-accent">~/</span>ibrahim-stitou
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                className={`rounded-md px-3 py-2 text-sm transition-colors hover:text-fg ${
                  active === id ? "text-accent" : "text-muted"
                }`}
              >
                {dict.nav[id]}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <a
            href={otherHref}
            hrefLang={otherCode.toLowerCase()}
            lang={otherCode.toLowerCase()}
            aria-label={dict.ui.switchLang}
            title={dict.ui.switchLang}
            className="rounded-md border border-border px-2.5 py-1.5 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <span className="text-fg">{dict.locale.toUpperCase()}</span> / {otherCode}
          </a>
          <ThemeToggle label={dict.ui.toggleTheme} />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-md text-muted hover:text-fg md:hidden"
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
        <ul id="mobile-nav" className="border-t border-border px-5 pb-4 pt-2 md:hidden">
          {SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={() => setOpen(false)}
                className="block rounded-md px-2 py-3 text-base text-muted hover:text-fg"
              >
                {dict.nav[id]}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

function ThemeToggle({ label }: { label: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.classList.contains("dark") ? "light" : "dark";
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage unavailable: theme still switches for this visit */
    }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-md text-muted transition-colors hover:text-fg"
    >
      <Sun className="hidden size-[18px] dark:block" />
      <Moon className="size-[18px] dark:hidden" />
    </button>
  );
}
