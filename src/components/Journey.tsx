import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { Dictionary } from "@/content/types";

/*
 * Studies and work drawn as `git log --graph`, newest first: `main` is the education path,
 * the work branch forks off during the bachelor's year and merges back after 21 months in parallel,
 * and a dashed internship branch sits at HEAD, waiting for a company.
 *
 * Each row draws its own slice of the graph (straight lane segments + one fixed-size curve at the top),
 * so rows can grow with wrapped text without distorting the graph.
 */

const X = { main: 14, work: 38 } as const;
const NODE_Y = 22;

type Lane = keyof typeof X;
type Tone = "main" | "work" | "head";

interface Row {
  node: { lane: Lane; tone: Tone; merge?: boolean };
  /** Straight segments: lane, from (top | node), to (node | bottom), style. */
  segments: { lane: Lane; from: "top" | "node"; to: "node" | "bottom"; tone: Tone }[];
  /** Optional curve inside the top band, between the two lanes. */
  curve?: { from: Lane; fromY: "top" | "node"; to: Lane; toY: "top" | "node"; tone: Tone };
  chip: string;
  date: string;
  title: ReactNode;
  meta?: ReactNode;
  extra?: ReactNode;
}

const STROKE: Record<Tone, string> = {
  main: "var(--subtle)",
  work: "var(--accent)",
  head: "#34d399",
};

const split = (period: string) => period.split(/\s[–-]\s/).map((s) => s.trim());

export function Journey({ dict }: { dict: Dictionary }) {
  const { journey: j, education, experience } = dict;
  const job = experience.items[0];
  const [jobStart, jobEnd] = split(job.period);
  const [ensi, supmti, istantic] = education.degrees;

  const degree = (d: (typeof education.degrees)[number]) => ({
    title: d.title,
    meta: (
      <>
        {d.school}
        {d.detail && <span className="text-subtle"> · {d.detail}</span>}
      </>
    ),
    date: d.period,
  });

  const rows: Row[] = [
    {
      node: { lane: "work", tone: "head" },
      segments: [{ lane: "work", from: "node", to: "bottom", tone: "head" }],
      chip: `HEAD → ${j.head}`,
      date: "2027",
      title: j.headTitle,
      meta: j.headDesc,
      extra: (
        <a
          href="#contact"
          className="group mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-600 transition-colors hover:bg-emerald-400/20 dark:text-emerald-300"
        >
          {j.cta}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      ),
    },
    {
      node: { lane: "main", tone: "main", merge: true },
      segments: [{ lane: "main", from: "node", to: "bottom", tone: "main" }],
      curve: { from: "work", fromY: "top", to: "main", toY: "node", tone: "head" },
      chip: `merge ${j.work} → ${j.main}`,
      date: jobEnd,
      title: j.merge,
      meta: `${job.company} · ${job.role}`,
    },
    {
      node: { lane: "main", tone: "main" },
      segments: [
        { lane: "main", from: "top", to: "bottom", tone: "main" },
        { lane: "work", from: "node", to: "bottom", tone: "work" },
      ],
      curve: { from: "work", fromY: "node", to: "main", toY: "top", tone: "work" },
      chip: j.main,
      ...degree(ensi),
    },
    {
      node: { lane: "work", tone: "work" },
      segments: [
        { lane: "main", from: "top", to: "bottom", tone: "main" },
        { lane: "work", from: "top", to: "bottom", tone: "work" },
      ],
      chip: j.work,
      date: jobStart,
      title: `${j.fork} · ${job.company}`,
      meta: job.role,
    },
    {
      node: { lane: "main", tone: "main" },
      segments: [{ lane: "main", from: "top", to: "bottom", tone: "main" }],
      curve: { from: "main", fromY: "node", to: "work", toY: "top", tone: "work" },
      chip: j.main,
      ...degree(supmti),
    },
    {
      node: { lane: "main", tone: "main" },
      segments: [{ lane: "main", from: "top", to: "node", tone: "main" }],
      chip: j.main,
      ...degree(istantic),
    },
  ];

  return (
    <ol className="journey">
      {rows.map((row, i) => (
        <li key={i} className="grid grid-cols-[56px_1fr] gap-x-2">
          <Graph row={row} />
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1 pb-8 pt-1">
            <div className="min-w-0 max-w-[34rem]">
              <span
                className={`inline-block rounded-md border px-1.5 py-0.5 text-[11px] ${
                  row.node.tone === "head"
                    ? "border-emerald-400/30 text-emerald-600 dark:text-emerald-300"
                    : row.node.tone === "work"
                      ? "border-accent/30 text-accent"
                      : "border-border text-subtle"
                }`}
              >
                {row.chip}
              </span>
              <h3 className="mt-2 text-[15px] font-medium leading-snug">{row.title}</h3>
              {row.meta && <p className="mt-1 text-sm text-muted">{row.meta}</p>}
              {row.extra}
            </div>
            <p className="pt-1 text-xs tabular-nums text-subtle">{row.date}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Graph({ row }: { row: Row }) {
  const { node, segments, curve } = row;
  const y = (v: "top" | "node") => (v === "top" ? 0 : NODE_Y);
  return (
    <div aria-hidden="true" className="relative">
      {segments.map((s, k) => (
        <span
          key={k}
          className="absolute w-0"
          style={{
            left: X[s.lane],
            top: s.from === "top" ? 0 : NODE_Y,
            bottom: s.to === "bottom" ? 0 : undefined,
            height: s.to === "node" ? NODE_Y : undefined,
            borderLeft: `1.5px ${s.tone === "head" ? "dashed" : "solid"} ${STROKE[s.tone]}`,
            translate: "-0.75px 0",
          }}
        />
      ))}
      {curve && (
        <svg className="absolute left-0 top-0 overflow-visible" width="56" height={NODE_Y}>
          <path
            d={`M${X[curve.from]} ${y(curve.fromY)} C${X[curve.from]} ${NODE_Y / 2} ${X[curve.to]} ${NODE_Y / 2} ${X[curve.to]} ${y(curve.toY)}`}
            fill="none"
            stroke={STROKE[curve.tone]}
            strokeWidth="1.5"
            strokeDasharray={curve.tone === "head" ? "3 3" : undefined}
          />
        </svg>
      )}
      <span
        className={`journey-node absolute grid place-items-center rounded-full ${node.tone === "head" ? "is-head" : ""}`}
        style={{
          left: X[node.lane],
          top: NODE_Y,
          width: node.merge ? 15 : 11,
          height: node.merge ? 15 : 11,
          translate: "-50% -50%",
          background: node.tone === "head" ? "var(--bg)" : "var(--bg)",
          border: `2px ${node.tone === "head" ? "dashed" : "solid"} ${STROKE[node.tone]}`,
        }}
      >
        {node.merge && <span className="size-[5px] rounded-full" style={{ background: STROKE.main }} />}
      </span>
    </div>
  );
}
