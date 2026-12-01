"use client";

import { useEffect, useState } from "react";

/** Types and deletes each phrase in turn. Static (first phrase) with reduced motion. */
export function Typewriter({ phrases }: { phrases: string[] }) {
  const [text, setText] = useState(phrases[0] ?? "");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let index = 0;
    let chars = phrases[0].length;
    let deleting = true;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const phrase = phrases[index];
      chars += deleting ? -1 : 1;
      setText(phrase.slice(0, chars));
      let delay = deleting ? 35 : 70;
      if (!deleting && chars === phrase.length) {
        deleting = true;
        delay = 2200;
      } else if (deleting && chars === 0) {
        deleting = false;
        index = (index + 1) % phrases.length;
        delay = 350;
      }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 2600);
    return () => clearTimeout(timer);
  }, [phrases]);

  return (
    <>
      <span className="sr-only">{phrases.join(" · ")}</span>
      <span aria-hidden="true">
        {text}
        <span className="caret" />
      </span>
    </>
  );
}
