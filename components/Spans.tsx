import Image from "next/image";
import Dot from "@/components/Dot";
import { ArrowIcon } from "@/components/icons";

export type Span = {
  id?: string;
  name: string;
  note: string;
  when: string;
  logo: string;
  href?: string;
  /** Months since the start of year 0. A span without an `end` is still running. */
  start: number;
  end?: number;
  /** When a running span is due to finish, if that is known. */
  due?: number;
};

/**
 * Jobs and a degree on one time axis, so that what overlapped is plain to
 * see. Each line runs from the month something started to the month it ended,
 * or to today.
 */
export default function Spans({ spans, now }: { spans: Span[]; now: number }) {
  const first = Math.floor(Math.min(...spans.map((s) => s.start)) / 12);
  const last = Math.floor(Math.max(now, ...spans.map((s) => s.due ?? s.end ?? now)) / 12);
  const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const at = (month: number) => ((month - first * 12) / (years.length * 12)) * 100;

  return (
    <div className="spans" style={{ "--years": years.length, "--now": `${at(now)}%` } as React.CSSProperties}>
      <div className="span-row span-axis" aria-hidden="true">
        <div className="lane">
          {years.map((year, i) => (
            <span key={year} className="lane-year" style={{ left: `${(i / years.length) * 100}%` }}>
              {year}
            </span>
          ))}
        </div>
      </div>

      <ul>
        {spans.map((span) => {
          const running = span.end === undefined;
          const end = span.end ?? now;
          return (
            <li key={span.name} id={span.id} className="span-row">
              <div className="span-who">
                <Image
                  src={span.logo}
                  alt=""
                  width={16}
                  height={16}
                  unoptimized={span.logo.endsWith(".svg")}
                  className="mark"
                />
                {span.href ? (
                  <a href={span.href} className="span-name">
                    {span.name}
                    <ArrowIcon />
                  </a>
                ) : (
                  <span className="span-name">{span.name}</span>
                )}
                <span className="span-note">{span.note}</span>
              </div>
              <div className="span-when">
                {running && <Dot label="Current" />}
                {span.when}
              </div>
              <div className="lane" aria-hidden="true">
                {span.due !== undefined && (
                  <i className="span-due" style={{ left: `${at(end)}%`, width: `${at(span.due) - at(end)}%` }} />
                )}
                <i
                  className="span-line"
                  data-running={running ? "" : undefined}
                  style={{ left: `${at(span.start)}%`, width: `${at(end) - at(span.start)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="span-row span-end" aria-hidden="true">
        <div className="lane">
          <span className="lane-now">Today</span>
        </div>
      </div>
    </div>
  );
}
