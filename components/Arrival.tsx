"use client";

import { useEffect, useState } from "react";
import { ArrowIcon } from "@/components/icons";

type Kind = "page" | "code" | "asset";

type Bar = {
  kind: Kind;
  what: string;
  start: number;
  end: number;
  bytes: number;
  cached: boolean;
};

type Phase = { name: string; start: number; end: number };

type Trace = {
  bars: Bar[];
  phases: Phase[];
  total: number;
  bytes: number;
  cached: number;
  painted: number | null;
};

const MOST = 44; // rows the plot has room for
const LEAST = 22; // a short list still gets thin bars

/** Vercel names its regions after the nearest airport. */
const CITIES: Record<string, string> = {
  arn1: "Stockholm",
  bom1: "Mumbai",
  cdg1: "Paris",
  cle1: "Cleveland",
  cpt1: "Cape Town",
  dub1: "Dublin",
  dxb1: "Dubai",
  fra1: "Frankfurt",
  gru1: "São Paulo",
  hkg1: "Hong Kong",
  hnd1: "Tokyo",
  iad1: "Washington",
  icn1: "Seoul",
  kix1: "Osaka",
  lhr1: "London",
  pdx1: "Portland",
  sfo1: "San Francisco",
  sin1: "Singapore",
  syd1: "Sydney",
};

const ms = (t: number) =>
  t < 995 ? `${Math.max(1, Math.round(t))} ms` : `${(t / 1000).toFixed(t < 9950 ? 2 : 1)} s`;

const size = (bytes: number) =>
  bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1000))} kB` : `${(bytes / 1e6).toFixed(1)} MB`;

/** What a request was for, in words: hashed file names say nothing. */
function describe(url: URL): { kind: Kind; what: string } {
  const inner = url.pathname === "/_next/image" ? url.searchParams.get("url") : null;
  const path = inner ? inner.split("?")[0] : url.pathname;
  const file = decodeURIComponent(path.split("/").pop() ?? "");
  const type = /\.(\w+)$/.exec(file)?.[1]?.toLowerCase() ?? "";

  if (type === "js") return { kind: "code", what: "A script" };
  if (type === "css") return { kind: "code", what: "The stylesheet" };
  if (/^woff2?$|^[ot]tf$/.test(type)) return { kind: "asset", what: "The typeface" };
  if (/^(png|jpe?g|webp|avif|gif|svg|ico)$/.test(type) || inner) {
    // Next.js adds a hash to the pictures it bundles: ora.d652bfb0.png
    return { kind: "asset", what: `Picture, ${file.replace(/\.[0-9a-f]{8}(?=\.\w+$)/, "")}` };
  }
  return { kind: "asset", what: "Data" };
}

function read(): Trace | null {
  const nav = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  if (!nav || !(nav.responseEnd > 0)) return null;

  const cached = (e: PerformanceResourceTiming) => e.transferSize === 0 && e.decodedBodySize > 0;

  const rest = (performance.getEntriesByType("resource") as PerformanceResourceTiming[])
    .filter((e) => e.responseEnd > 0)
    .sort((a, b) => a.startTime - b.startTime || a.responseEnd - b.responseEnd)
    .slice(0, MOST - 1)
    .map((e): Bar => {
      let about: ReturnType<typeof describe> = { kind: "asset", what: "Data" };
      try {
        about = describe(new URL(e.name));
      } catch {
        // An address the browser won't parse is still a request.
      }
      return {
        ...about,
        start: e.startTime,
        end: e.responseEnd,
        bytes: e.transferSize,
        cached: cached(e),
      };
    });

  const page: Bar = {
    kind: "page",
    what: "The page itself",
    start: 0,
    end: nav.responseEnd,
    bytes: nav.transferSize,
    cached: cached(nav),
  };

  // The steps of the first request. One that took no time was skipped: the
  // browser already knew the address, or still had a connection open.
  const phases = [
    { name: "DNS", start: nav.domainLookupStart, end: nav.domainLookupEnd },
    { name: "Connect", start: nav.connectStart, end: nav.connectEnd },
    { name: "Wait", start: nav.requestStart, end: nav.responseStart },
    { name: "Download", start: nav.responseStart, end: nav.responseEnd },
  ].filter((p) => p.end - p.start >= 1);

  const paint = performance.getEntriesByName("first-contentful-paint")[0];
  const painted = paint ? paint.startTime : null;

  const bars = [page, ...rest];
  return {
    bars,
    phases,
    total: Math.max(...bars.map((b) => b.end), painted ?? 0),
    bytes: bars.reduce((sum, b) => sum + b.bytes, 0),
    cached: bars.filter((b) => b.cached).length,
    painted,
  };
}

/** A round step that puts between three and six marks on the time axis. */
function step(total: number): number {
  for (const base of [1, 10, 100, 1000, 10000]) {
    for (const n of [1, 2, 5]) {
      if (total / (n * base) <= 6) return n * base;
    }
  }
  return 100000;
}

/**
 * The requests your browser made to load this page, drawn on a time axis. The
 * numbers come from the browser's own log of the visit, and stay in it.
 */
export default function Arrival({ article }: { article: string }) {
  const [trace, setTrace] = useState<Trace | null | "none">(null);
  const [city, setCity] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const request = new AbortController();

    function measure() {
      // The last pictures are often still arriving when the page says it is loaded.
      timer = setTimeout(() => {
        setTrace(read() ?? "none");

        // The address of the server that answered is in the response's headers.
        fetch(location.pathname, { method: "HEAD", cache: "no-store", signal: request.signal })
          .then((res) => {
            const region = res.headers.get("x-vercel-id")?.split("::")[0] ?? "";
            if (CITIES[region]) setCity(CITIES[region]);
          })
          .catch(() => {});
      }, 350);
    }

    if (document.readyState === "complete") measure();
    else window.addEventListener("load", measure, { once: true });

    return () => {
      clearTimeout(timer);
      request.abort();
      window.removeEventListener("load", measure);
    };
  }, []);

  if (trace === "none") return null;

  const rows = trace ? trace.bars.length : 0;
  const pitch = 100 / Math.max(rows, LEAST);
  const at = (t: number) => (trace ? (t / trace.total) * 100 : 0);
  const every = trace ? step(trace.total) : 0;
  const marks = trace
    ? Array.from({ length: Math.floor(trace.total / every) + 1 }, (_, i) => i * every)
    : [];

  let summary = "Reading your browser’s log of this visit…";
  if (trace) {
    const n = trace.bars.length;
    summary =
      trace.cached === n
        ? `Your browser needed ${n} files to load this page, and already had them all. It took ${ms(trace.total)}.`
        : `Your browser made ${n} requests to load this page: ${size(trace.bytes)} in ${ms(trace.total)}${
            city ? `, answered from ${city}` : ""
          }.${trace.cached > 0 ? ` ${trace.cached} of them never left your device.` : ""}`;
  }

  const bar = trace && picked !== null ? trace.bars[picked] : null;

  return (
    <figure className="frame arrival js-only">
      <figcaption className="arrival-head">
        <span className="arrival-title">How this page reached you</span>
        <span className="arrival-readout" aria-hidden="true">
          {bar ? (
            <>
              <span className="text-ink">{bar.what}</span>
              {bar.cached ? ", from your cache" : `, ${size(bar.bytes)}`}, {ms(bar.end - bar.start)}
            </>
          ) : (
            <>
              <span className="key-dot" data-kind="page" />
              The page
              <span className="key-dot" data-kind="code" />
              Code
              <span className="key-dot" data-kind="asset" />
              Type and pictures
            </>
          )}
        </span>
      </figcaption>

      <div
        className="plot"
        role="img"
        aria-label={trace ? summary : undefined}
        data-drawn={trace ? "" : undefined}
        data-picking={bar ? "" : undefined}
        onPointerMove={(event) => {
          if (!trace) return;
          const rows = event.currentTarget.querySelector(".plot-rows");
          if (!rows) return;
          const box = rows.getBoundingClientRect();
          const i = Math.floor(((event.clientY - box.top) / box.height) * (100 / pitch));
          setPicked(i >= 0 && i < trace.bars.length ? i : null);
        }}
        onPointerLeave={() => setPicked(null)}
      >
        {marks.map((t) => (
          <span key={t} className="plot-mark" style={{ left: `${at(t)}%` }} />
        ))}

        {/* Both strips are here from the start, so nothing moves when the bars arrive */}
        <div className="plot-lane">
          {trace && (
            <>
              {trace.phases.map(
                (p) =>
                  at(p.end - p.start) >= 7 && (
                    <span key={p.name} className="plot-step" style={{ left: `${at(p.start)}%` }}>
                      {p.name} <span className="max-sm:hidden">{ms(p.end - p.start)}</span>
                    </span>
                  )
              )}
              {trace.painted !== null && (
                <span
                  className="plot-flag"
                  data-side={at(trace.painted) > 70 ? "left" : undefined}
                  style={{ left: `${at(trace.painted)}%` }}
                >
                  First paint, {ms(trace.painted)}
                </span>
              )}
            </>
          )}
        </div>

        <div className="plot-rows">
          {trace && (
            <>
              {trace.painted !== null && (
                <span className="plot-paint" style={{ left: `${at(trace.painted)}%` }} />
              )}
              {trace.bars.map((b, i) => (
                <span
                  key={i}
                  className="plot-bar"
                  data-kind={b.kind}
                  data-picked={picked === i ? "" : undefined}
                  style={
                    {
                      left: `${at(b.start)}%`,
                      width: `${at(b.end - b.start)}%`,
                      top: `${i * pitch}%`,
                      height: `${pitch}%`,
                      "--from": at(b.start) / 100,
                      "--span": at(b.end - b.start) / 100,
                    } as React.CSSProperties
                  }
                >
                  {/* The first request shows its steps: a gap wherever one ends */}
                  {i === 0 &&
                    trace.phases.slice(1).map((p) => (
                      <i
                        key={p.name}
                        style={{ left: `${((p.start - b.start) / (b.end - b.start || 1)) * 100}%` }}
                      />
                    ))}
                </span>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="plot-axis" aria-hidden="true">
        {marks.map((t) => (
          <span key={t} style={{ left: `${at(t)}%` }}>
            {t === 0 ? "0" : ms(t)}
          </span>
        ))}
      </div>

      <p className="arrival-note">
        {summary}
        {trace && (
          <>
            {" "}
            Each one carried HTTP headers.{" "}
            <a href={article} className="link">
              I wrote about what they say
              <ArrowIcon size={12} />
            </a>
          </>
        )}
      </p>
    </figure>
  );
}
