import type { Project } from "@/lib/data";

/**
 * Drawings for projects that have nothing to screenshot: a library, a CLI,
 * a pipeline. They share one small vocabulary of boxes, lines and squares,
 * and take their colours from the theme.
 */

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

function Node({
  x,
  y,
  w,
  label,
  tone = "plain",
}: {
  x: number;
  y: number;
  w: number;
  label: string;
  tone?: "plain" | "soft" | "solid";
}) {
  const fill = { plain: "var(--color-paper)", soft: "var(--color-on-soft)", solid: "var(--color-on)" }[tone];
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={26}
        rx={7}
        fill={fill}
        stroke={tone === "plain" ? "var(--color-line)" : "none"}
      />
      <text
        x={x + w / 2}
        y={y + 17}
        textAnchor="middle"
        fontSize="11"
        fill={tone === "solid" ? "var(--color-paper)" : "var(--color-ink)"}
      >
        {label}
      </text>
    </g>
  );
}

const wire = {
  fill: "none",
  stroke: "var(--color-faint)",
  strokeWidth: 1.2,
  strokeLinecap: "round",
} as const;

function Research() {
  return (
    <>
      <path
        {...wire}
        d="M72 100H92M138 100C153 100 151 51 166 51M138 100H166M138 100C153 100 151 149 166 149M240 51C255 51 253 100 268 100M240 100H268M240 149C255 149 253 100 268 100"
      />
      <Node x={14} y={87} w={58} label="Clarify" />
      <Node x={92} y={87} w={46} label="Plan" />
      {[38, 87, 136].map((y) => (
        <Node key={y} x={166} y={y} w={74} label="Research" tone="soft" />
      ))}
      <Node x={268} y={87} w={40} label="Write" tone="solid" />
    </>
  );
}

function Terminal() {
  const answers = [
    ["Framework", "Next.js"],
    ["Styling", "Tailwind CSS"],
    ["Auth", "Better-auth"],
    ["ORM", "Prisma"],
  ];
  return (
    <g fontFamily={MONO} fontSize="11">
      <rect x={34} y={26} width={252} height={148} rx={10} fill="var(--color-paper)" stroke="var(--color-line)" />
      {[50, 62, 74].map((cx) => (
        <circle key={cx} cx={cx} cy={42} r={3} fill="var(--color-line)" />
      ))}
      <text x={50} y={72} fill="var(--color-ink)">
        <tspan fill="var(--color-on)">$</tspan> create-anvil
      </text>
      {answers.map(([question, answer], i) => (
        <text key={question} x={50} y={94 + i * 19} fill="var(--color-muted)">
          {question}
          <tspan x={132} fill="var(--color-ink)">
            {answer}
          </tspan>
        </text>
      ))}
    </g>
  );
}

function Pipeline() {
  const frames = Array.from({ length: 16 }, (_, i) => i);
  return (
    <>
      <path {...wire} d="M74 75H92M144 75H162M224 75H242" />
      <Node x={16} y={62} w={58} label="Upload" />
      <Node x={92} y={62} w={52} label="Queue" />
      <Node x={162} y={62} w={62} label="FFmpeg" tone="soft" />
      <Node x={242} y={62} w={62} label="Storage" tone="solid" />
      {/* Frames of a video, part-way through being transcoded. */}
      {frames.map((i) => (
        <rect
          key={i}
          x={16 + i * 18.2}
          y={122}
          width={14.2}
          height={14.2}
          rx={3}
          fill={i < 9 ? "var(--color-on)" : i < 11 ? "var(--color-on-soft)" : "var(--color-off)"}
        />
      ))}
    </>
  );
}

function Metrics() {
  const buckets = [18, 34, 62, 88, 70, 46, 28, 14, 8];
  return (
    <>
      <text x={24} y={46} fontFamily={MONO} fontSize="10.5" fill="var(--color-muted)">
        # TYPE http_request_duration_seconds
        <tspan fill="var(--color-ink)"> histogram</tspan>
      </text>
      {buckets.map((height, i) => (
        <rect
          key={i}
          x={24 + i * 31}
          y={160 - height}
          width={24}
          height={height}
          rx={4}
          fill={height === Math.max(...buckets) ? "var(--color-on)" : "var(--color-on-soft)"}
        />
      ))}
      <path d="M24 164.5H296" stroke="var(--color-line)" strokeWidth="1" />
    </>
  );
}

const ART = { research: Research, terminal: Terminal, pipeline: Pipeline, metrics: Metrics };

export default function ProjectArt({ kind }: { kind: NonNullable<Project["art"]> }) {
  const Drawing = ART[kind];
  return (
    <svg viewBox="0 0 320 200" className="size-full" aria-hidden="true">
      <Drawing />
    </svg>
  );
}
