"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary, Shot } from "@/content/types";

type Ui = Dictionary["ui"];

const srcSet = (src: string) => `${src}-sm.webp 720w, ${src}.webp 1600w`;

/**
 * Main screenshot + thumbnails; opens a keyboard-accessible lightbox (native <dialog>).
 * With `lead` (e.g. a demo video) in place of the main screenshot, each thumbnail opens the lightbox directly.
 */
export function Gallery({ shots, ui, lead }: { shots: Shot[]; ui: Ui; lead?: React.ReactNode }) {
  const [current, setCurrent] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const shot = shots[current];

  const go = useCallback(
    (delta: number) => setCurrent((i) => (i + delta + shots.length) % shots.length),
    [shots.length],
  );

  // Focus the close button without scrolling the page behind the modal.
  const open = () => {
    dialogRef.current?.showModal();
    closeRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    dialog.addEventListener("keydown", onKey);
    return () => dialog.removeEventListener("keydown", onKey);
  }, [go]);

  return (
    <div>
      {lead ?? (
        <button
          type="button"
          onClick={open}
          className="group/shot relative block w-full overflow-hidden rounded-2xl border border-border bg-surface-2"
          aria-label={`${shot.alt} (${ui.screenshots})`}
        >
          <img
            src={`${shot.src}-sm.webp`}
            srcSet={srcSet(shot.src)}
            sizes="(min-width: 896px) 870px, 100vw"
            alt={shot.alt}
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
            className={`aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover/shot:scale-[1.02] ${
              shot.tall ? "object-top" : "object-left-top"
            }`}
          />
          <span className="absolute end-3 top-3 grid size-8 place-items-center rounded-md bg-black/60 text-white opacity-0 transition-opacity group-hover/shot:opacity-100 group-focus-visible/shot:opacity-100">
            <Maximize2 className="size-4" aria-hidden="true" />
          </span>
        </button>
      )}

      <ul className="mt-2 grid grid-cols-6 gap-2" aria-label={ui.screenshots}>
        {shots.map((s, i) => (
          <li key={s.src}>
            <button
              type="button"
              onClick={() => {
                setCurrent(i);
                if (lead) open();
              }}
              aria-label={s.alt}
              aria-pressed={lead ? undefined : i === current}
              className={`block w-full overflow-hidden rounded-lg border transition ${
                lead
                  ? "border-border opacity-80 hover:border-fg/50 hover:opacity-100"
                  : i === current
                    ? "border-fg/50"
                    : "border-border opacity-50 hover:opacity-100"
              }`}
            >
              <img
                src={`${s.src}-sm.webp`}
                alt=""
                width={720}
                height={405}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover object-left-top"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={ui.screenshots}
        onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
        className="m-auto max-h-[94svh] w-[min(1400px,96vw)] max-w-none overflow-visible bg-transparent p-0 text-white"
      >
        <div className="relative">
          <img
            src={`${shot.src}.webp`}
            alt={shot.alt}
            className="mx-auto block max-h-[84svh] w-auto max-w-full rounded-lg object-contain"
          />
          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="text-sm text-white/80">
              <span className="tabular-nums">
                {current + 1}/{shots.length}
              </span>{" "}
              · {shot.alt}
            </p>
            <div className="flex shrink-0 gap-2">
              <LightboxButton label={ui.previous} onClick={() => go(-1)}>
                <ChevronLeft className="size-5" />
              </LightboxButton>
              <LightboxButton label={ui.next} onClick={() => go(1)}>
                <ChevronRight className="size-5" />
              </LightboxButton>
              <LightboxButton ref={closeRef} label={ui.close} onClick={() => dialogRef.current?.close()}>
                <X className="size-5" />
              </LightboxButton>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function LightboxButton({
  ref,
  label,
  onClick,
  children,
}: {
  ref?: React.Ref<HTMLButtonElement>;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-10 place-items-center rounded-md border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
    >
      {children}
    </button>
  );
}
