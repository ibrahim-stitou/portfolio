"use client";

import { useState } from "react";
import type { ArchNodeId, Dictionary } from "@/content/types";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/*
 * LogiFlow's production architecture (source: logiflow-infra/docs/01-architecture.md),
 * drawn as an interactive SVG blueprint. Geometry lives here; all text comes from the dictionary.
 */

type Kind = "edge" | "app" | "data" | "external" | "aws";

const W = 120;
const H = 50;

const NODES: Record<ArchNodeId, { x: number; y: number; label: string; sub: string; kind: Kind }> = {
  users: { x: 72, y: 214, label: "Users", sub: "HTTPS", kind: "external" },
  caddy: { x: 252, y: 214, label: "Caddy", sub: ":443 · TLS", kind: "edge" },
  frontend: { x: 412, y: 126, label: "Angular", sub: "frontend · nginx", kind: "app" },
  backend: { x: 412, y: 214, label: "Spring Boot", sub: "backend · :8080", kind: "app" },
  keycloak: { x: 412, y: 302, label: "Keycloak", sub: "auth · OIDC", kind: "app" },
  ai: { x: 560, y: 150, label: "AI service", sub: "Flask · :8000", kind: "app" },
  postgres: { x: 560, y: 290, label: "PostgreSQL", sub: "PostGIS · pgvector", kind: "data" },
  groq: { x: 748, y: 112, label: "Groq", sub: "LLM", kind: "external" },
  osrm: { x: 748, y: 200, label: "OSRM", sub: "routing", kind: "external" },
  route53: { x: 252, y: 430, label: "Route 53", sub: "DNS", kind: "aws" },
  s3: { x: 412, y: 430, label: "S3", sub: "backups · tfstate", kind: "aws" },
  ssm: { x: 560, y: 430, label: "SSM", sub: "Run Command", kind: "aws" },
  github: { x: 748, y: 430, label: "GitHub Actions", sub: "OIDC → AWS", kind: "external" },
};

const KIND_COLOR: Record<Kind, string> = {
  edge: "#f59e0b",
  app: "#7c9cff",
  data: "#34d399",
  external: "#c084fc",
  aws: "#fb923c",
};

/** [from, to, flow?] — flow edges carry animated requests, the others are control / operations links. */
const EDGES: [ArchNodeId, ArchNodeId | "ec2", boolean][] = [
  ["users", "caddy", true],
  ["caddy", "frontend", true],
  ["caddy", "backend", true],
  ["caddy", "keycloak", true],
  ["backend", "ai", true],
  ["backend", "postgres", true],
  ["keycloak", "postgres", true],
  ["ai", "postgres", true],
  ["ai", "groq", true],
  ["ai", "osrm", true],
  ["users", "route53", false],
  ["postgres", "s3", false],
  ["github", "ssm", false],
  ["ssm", "ec2", false],
];

const EC2 = { x: 178, y: 62, w: 450, h: 304 };
const point = (id: ArchNodeId | "ec2") => (id === "ec2" ? { x: 560, y: EC2.y + EC2.h } : NODES[id]);

/** Horizontal S-curve between two centres; straight when they share an axis. */
function edgePath(a: { x: number; y: number }, b: { x: number; y: number }) {
  if (a.x === b.x || a.y === b.y) return `M${a.x} ${a.y} L${b.x} ${b.y}`;
  const mx = (a.x + b.x) / 2;
  return `M${a.x} ${a.y} C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
}

export function Architecture({ dict }: { dict: Dictionary }) {
  const { architecture: t } = dict;
  const [active, setActive] = useState<ArchNodeId | null>(null);

  const labelOf = (id: ArchNodeId) => t.nodes[id].label ?? NODES[id].label;
  const linked = (from: string, to: string) => active !== null && (from === active || to === active);
  const neighbours = new Set<string>(
    active ? EDGES.flatMap(([f, to]) => (f === active ? [to] : to === active ? [f] : [])) : [],
  );

  return (
    <Section id="architecture" title={t.title} intro={t.intro}>
      <Reveal>
        <div className="arch spot rounded-[22px] border border-border bg-surface">
          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 820 490"
              className="block w-full min-w-[680px]"
              role="group"
              aria-label={t.title}
              data-active={active ?? undefined}
            >
              <defs>
                <pattern id="arch-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="0.9" fill="var(--rail)" />
                </pattern>
              </defs>
              <rect width="820" height="490" fill="url(#arch-grid)" />

              {/* Frames */}
              <rect x="152" y="24" width="502" height="456" rx="18" className="arch-frame" />
              <text x="170" y="46" className="arch-caption">
                {t.aws}
              </text>
              <rect x={EC2.x} y={EC2.y} width={EC2.w} height={EC2.h} rx="14" className="arch-frame arch-frame-inner" />
              <text x={EC2.x + 16} y={EC2.y + 22} className="arch-caption">
                {t.ec2}
              </text>

              {/* Edges */}
              {EDGES.map(([from, to, flow]) => {
                const d = edgePath(point(from), point(to));
                const on = linked(from, to);
                return (
                  <path
                    key={`${from}-${to}`}
                    id={`edge-${from}-${to}`}
                    d={d}
                    pathLength={flow ? 1 : undefined}
                    className={`arch-edge ${flow ? "arch-flow arch-draw" : "arch-ctrl"} ${on ? "is-on" : ""} ${
                      active && !on ? "is-dim" : ""
                    }`}
                  />
                );
              })}

              {/* Requests travelling along the flow edges */}
              <g className="arch-packets" aria-hidden="true">
                {EDGES.filter(([, , flow]) => flow).map(([from, to], i) => (
                  <circle key={`p-${from}-${to}`} r="3" className={linked(from, to) || !active ? "" : "is-dim"}>
                    <animateMotion dur={`${2.2 + (i % 3) * 0.4}s`} begin={`${(i * 0.37) % 2}s`} repeatCount="indefinite">
                      <mpath href={`#edge-${from}-${to}`} />
                    </animateMotion>
                  </circle>
                ))}
              </g>

              {/* Nodes */}
              {(Object.keys(NODES) as ArchNodeId[]).map((id) => {
                const n = NODES[id];
                const state = active === id ? "is-active" : neighbours.has(id) ? "is-near" : active ? "is-dim" : "";
                return (
                  <g
                    key={id}
                    transform={`translate(${n.x - W / 2} ${n.y - H / 2})`}
                    className={`arch-node ${state}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${labelOf(id)}: ${t.nodes[id].desc}`}
                    aria-pressed={active === id}
                    onMouseEnter={() => setActive(id)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(id)}
                    onBlur={() => setActive(null)}
                    onClick={() => setActive(id)}
                  >
                    <rect width={W} height={H} rx="12" className="arch-box" />
                    <circle cx="16" cy="19" r="3.5" fill={KIND_COLOR[n.kind]} />
                    <text x="27" y="23" className="arch-label">
                      {labelOf(id)}
                    </text>
                    <text x="16" y="38" className="arch-sub">
                      {n.sub}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p aria-live="polite" className="min-h-[2.75rem] text-sm leading-snug text-muted sm:max-w-[34rem]">
              {active ? (
                <>
                  <span className="font-medium text-fg">{labelOf(active)}</span> · {t.nodes[active].desc}
                </>
              ) : (
                t.hint
              )}
            </p>
            <ul className="flex shrink-0 gap-4 text-xs text-subtle">
              <li className="flex items-center gap-2">
                <svg width="22" height="6" aria-hidden="true">
                  <line x1="0" y1="3" x2="22" y2="3" stroke="var(--accent)" strokeWidth="1.5" />
                  <circle cx="14" cy="3" r="2.5" fill="var(--accent)" />
                </svg>
                {t.flow}
              </li>
              <li className="flex items-center gap-2">
                <svg width="22" height="6" aria-hidden="true">
                  <line x1="0" y1="3" x2="22" y2="3" stroke="var(--subtle)" strokeWidth="1.2" strokeDasharray="3 3" />
                </svg>
                {t.control}
              </li>
            </ul>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
