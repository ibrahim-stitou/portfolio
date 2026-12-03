import { Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/content/site";
import type { Dictionary } from "@/content/types";
import { CommitComposer } from "./CommitComposer";
import { CopyButton } from "./CopyButton";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { Reveal } from "./Reveal";
import { card, Section } from "./Section";

export function Contact({ dict }: { dict: Dictionary }) {
  const { contact, ui } = dict;
  const channels = [
    { icon: Phone, label: site.phone, href: site.phoneHref },
    { icon: LinkedInIcon, label: "linkedin.com/in/ibrahimstitou", href: site.linkedin, external: true },
    { icon: GitHubIcon, label: "github.com/ibrahim-stitou", href: site.github, external: true },
  ];

  return (
    <>
      <Section id="contact" title={contact.title}>
        <Reveal>
          <div className={`${card} p-6 sm:p-8`}>
            <p className="font-display max-w-xl text-3xl leading-tight sm:text-[2.1rem]">{contact.lead}</p>
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${site.email}`}
                className="inline-flex h-10 max-w-full items-center gap-2 rounded-xl bg-fg px-4 text-sm font-medium text-bg transition-opacity hover:opacity-85"
              >
                <Mail className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{site.email}</span>
              </a>
              <CopyButton value={site.email} label={ui.copyEmail} copiedLabel={ui.copied} />
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-emerald-400" />
              {contact.availability}
            </p>

            <CommitComposer locale={dict.locale} />

            <ul className="mt-8 grid gap-2 border-t border-border pt-6 sm:grid-cols-2">
              {channels.map(({ icon: Icon, label, href, external }) => (
                <li key={href}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm transition-colors hover:border-fg/30"
                  >
                    <Icon className="size-4 shrink-0 text-subtle" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </a>
                </li>
              ))}
              <li className="flex items-center gap-3 px-4 py-3 text-sm text-muted">
                <MapPin className="size-4 shrink-0 text-subtle" aria-hidden="true" />
                {dict.hero.location}
              </li>
            </ul>
          </div>
        </Reveal>
      </Section>

      <footer className="rule px-6 pt-12 text-center sm:px-12">
        <p className="font-display text-2xl">{contact.closing}</p>
        <p className="mt-3 text-xs text-subtle">
          © {new Date().getFullYear()} {site.name} · {ui.builtWith}
        </p>
        <p className="mt-2 hidden text-xs text-subtle md:block">{ui.blueprintHint}</p>
        <div aria-hidden="true" className="mt-10 overflow-hidden">
          <p className="giant font-display -mb-[0.2em] select-none whitespace-nowrap text-[clamp(3.2rem,14.5vw,8.4rem)] leading-none">
            Ibrahim <span className="italic">Stitou</span>
          </p>
        </div>
      </footer>
    </>
  );
}
