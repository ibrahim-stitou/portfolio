"use client";

import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Silent looping demo: plays only while visible, and waits for a click when the user prefers reduced motion. */
export function DemoVideo({
  src,
  poster,
  label,
  sound = false,
  playWithSound,
}: {
  src: string;
  poster: string;
  label: string;
  sound?: boolean;
  playWithSound: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? void video.play().catch(() => {}) : video.pause()),
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  /** From the start, with the player's own controls: it is now a film, not a background loop. */
  const listen = () => {
    const video = ref.current;
    if (!video) return;
    setListening(true);
    video.muted = false;
    video.currentTime = 0;
    void video.play().catch(() => {});
  };

  const player = (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={label}
      muted={!listening}
      loop={!listening}
      playsInline
      preload="metadata"
      controls={reduced || listening}
      width={1920}
      height={1020}
      className="block w-full rounded-2xl border border-border bg-black"
    />
  );
  if (!sound) return player;
  return (
    <div className="relative">
      {player}
      {!listening && (
        <button
          type="button"
          onClick={listen}
          className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-black/70 px-3.5 py-2 text-xs font-medium text-white backdrop-blur transition-colors hover:bg-black/90 sm:text-sm"
        >
          <Volume2 className="size-4" aria-hidden />
          {playWithSound}
        </button>
      )}
    </div>
  );
}
