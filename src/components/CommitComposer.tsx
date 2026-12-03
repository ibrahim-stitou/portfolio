"use client";

import { GitCommitHorizontal, Send } from "lucide-react";
import { useState } from "react";
import { site } from "@/content/site";
import type { Locale } from "@/content/types";

const STR = {
  fr: {
    title: "Ou écrivez-moi comme un commit",
    subject: "Sujet du message",
    body: "Message",
    subjectPh: "feat: proposition de stage PFE chez …",
    bodyPh: "Le poste, l'équipe, les dates… je réponds rapidement.",
    types: [
      { type: "feat", label: "une opportunité", text: "proposition de stage PFE" },
      { type: "docs", label: "une question", text: "question sur un projet" },
      { type: "chore", label: "juste bonjour", text: "dire bonjour" },
    ],
    push: "git push",
    hint: "Ouvre votre messagerie avec le message prêt à envoyer.",
    shortcut: "Ctrl + Entrée",
    pushed: "Poussé. En attente de review dans votre messagerie.",
    long: "Gardez le sujet court : 50 caractères, c'est la règle.",
  },
  en: {
    title: "Or write to me like a commit",
    subject: "Message subject",
    body: "Message",
    subjectPh: "feat: PFE internship offer at …",
    bodyPh: "The role, the team, the dates… I reply quickly.",
    types: [
      { type: "feat", label: "an opportunity", text: "PFE internship offer" },
      { type: "docs", label: "a question", text: "question about a project" },
      { type: "chore", label: "just hello", text: "say hello" },
    ],
    push: "git push",
    hint: "Opens your mail client with the message ready to send.",
    shortcut: "Ctrl + Enter",
    pushed: "Pushed. Awaiting review in your mail client.",
    long: "Keep the subject short: 50 characters is the rule.",
  },
} as const;

function shortHash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

/** Contact form written as a git commit; "git push" opens the visitor's mail client, nothing is sent from the page. */
export function CommitComposer({ locale }: { locale: Locale }) {
  const t = STR[locale];
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [pushed, setPushed] = useState(false);

  const len = subject.length;
  const tone = len > 72 ? "text-rose-400" : len > 50 ? "text-amber-400" : "text-subtle";
  const finalSubject = subject.trim() || t.subjectPh.replace(" …", "");
  const href = `mailto:${site.email}?subject=${encodeURIComponent(finalSubject)}${
    body.trim() ? `&body=${encodeURIComponent(body.trim())}` : ""
  }`;

  const push = () => {
    setPushed(true);
    window.location.href = href;
  };

  return (
    <div className="mt-8 border-t border-border pt-6">
      <p className="flex items-center gap-2 text-sm text-muted">
        <GitCommitHorizontal className="size-4 text-accent" aria-hidden="true" />
        {t.title}
      </p>

      <div className="mt-4 overflow-hidden rounded-xl border border-border bg-surface-2 font-mono text-[13px]">
        <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-2 text-[11px] text-subtle">
          <span>COMMIT_EDITMSG</span>
          <span className="tabular-nums">
            <span className={tone}>{len}</span>/50
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 px-3 pt-3">
          {t.types.map((ty) => (
            <button
              key={ty.type}
              type="button"
              onClick={() => setSubject(`${ty.type}: ${ty.text}`)}
              className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11.5px] text-subtle transition-colors hover:border-accent/50 hover:text-fg"
            >
              <span className="text-accent">{ty.type}</span> · {ty.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            push();
          }}
        >
          <label className="sr-only" htmlFor="commit-subject">
            {t.subject}
          </label>
          <input
            id="commit-subject"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setPushed(false);
            }}
            placeholder={t.subjectPh}
            maxLength={120}
            autoComplete="off"
            className="block w-full bg-transparent px-3 pb-1 pt-3 font-medium text-fg outline-none placeholder:text-subtle/70"
          />
          <label className="sr-only" htmlFor="commit-body">
            {t.body}
          </label>
          <textarea
            id="commit-body"
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setPushed(false);
            }}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                push();
              }
            }}
            placeholder={t.bodyPh}
            rows={3}
            className="block w-full resize-y bg-transparent px-3 pb-3 pt-2 text-muted outline-none placeholder:text-subtle/70"
          />
          {len > 50 && <p className="px-3 pb-2 text-[11.5px] text-amber-400">{t.long}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-3 py-2.5">
            <p className="min-w-0 truncate text-[11.5px] text-subtle" aria-live="polite">
              {pushed ? (
                <span className="text-emerald-400">✓ {t.pushed}</span>
              ) : (
                <>
                  <span className="text-amber-400">{shortHash(finalSubject + body)}</span>{" "}
                  <span className="text-accent">(HEAD → ibrahim/inbox)</span> <span className="text-fg">{finalSubject}</span>
                </>
              )}
            </p>
            <button
              type="submit"
              title={t.shortcut}
              className="inline-flex h-8 shrink-0 items-center gap-2 rounded-lg bg-fg px-3 font-sans text-[13px] font-medium text-bg transition-opacity hover:opacity-85"
            >
              <Send className="size-3.5" aria-hidden="true" />
              {t.push}
            </button>
          </div>
        </form>
      </div>
      <p className="mt-2 text-xs text-subtle">
        {t.hint} <kbd className="rounded border border-border px-1 text-[10px]">{t.shortcut}</kbd>
      </p>
    </div>
  );
}
