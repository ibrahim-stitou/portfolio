import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/content/site";
import type { Dictionary } from "@/content/types";
import { CopyButton } from "./CopyButton";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function Contact({ dict }: { dict: Dictionary }) {
  const { contact, ui } = dict;
  const channels = [
    { icon: Phone, label: site.phone, href: site.phoneHref },
    { icon: LinkedInIcon, label: "linkedin.com/in/ibrahim-stitou", href: site.linkedin, external: true },
    { icon: GitHubIcon, label: "github.com/ibrahim-stitou", href: site.github, external: true },
  ];

  return (
    <>
      <Section id="contact" index="06" title={contact.title}>
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 sm:p-10">
            <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-70" />
            <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <p className="max-w-xl text-xl leading-relaxed">{contact.lead}</p>
                <div className="mt-7 flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${site.email}`}
                    className="inline-flex max-w-full items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition hover:shadow-[0_0_24px_-4px_var(--accent)]"
                  >
                    <Mail className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{site.email}</span>
                  </a>
                  <CopyButton value={site.email} label={ui.copyEmail} copiedLabel={ui.copied} />
                </div>
                <p className="mt-6 flex items-center gap-2 text-sm text-accent">
                  <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
                  {contact.availability}
                </p>
              </div>

              <ul className="space-y-2 self-center">
                {channels.map(({ icon: Icon, label, href, external }) => (
                  <li key={href}>
                    <a
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="flex items-center gap-3 rounded-lg border border-border bg-bg/60 px-4 py-3 text-sm transition-colors hover:border-accent hover:text-accent"
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </a>
                  </li>
                ))}
                <li className="flex items-center gap-3 px-4 py-2 text-sm text-muted">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  {dict.hero.location}
                </li>
              </ul>
            </div>
          </div>
        </Reveal>
      </Section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="text-fg">{contact.closing}</p>
            <p className="mt-1 font-mono text-xs">
              © {new Date().getFullYear()} {site.name} · {ui.builtWith}
            </p>
          </div>
          <a href="#top" className="inline-flex items-center gap-1.5 hover:text-accent">
            <ArrowUp className="size-4" aria-hidden="true" />
            {ui.backToTop}
          </a>
        </div>
      </footer>
    </>
  );
}
