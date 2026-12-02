"use client";

import { useEffect } from "react";

/**
 * Page-wide pointer and scroll effects, one listener each:
 * - --scroll (0..1) on <html>, drives the signal on the left rail;
 * - --mx / --my on the nearest `.spot` element under the pointer, drives spotlights.
 * Both only write CSS variables, batched to one update per animation frame.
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

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    document.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(pointerFrame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", onPointer);
    };
  }, []);
  return null;
}
