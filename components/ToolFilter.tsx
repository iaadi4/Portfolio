"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { buildFilter, normalize, positions } from "@/lib/bloom";

// One yes, one no, and one that fools the filter.
const EXAMPLES = ["Rust", "COBOL", "Spring"];

const list = new Intl.ListFormat("en", { type: "conjunction" });

function ask(query: string, filter: number[], tools: string[]) {
  const key = normalize(query);
  if (!key) return null;

  const bits = positions(key).sort((a, b) => a - b);
  const unset = bits.filter((b) => filter[b] === -1);
  const known = tools.find((tool) => normalize(tool) === key);

  if (unset.length > 0) {
    return {
      bits,
      verdict: "Definitely not on my list.",
      reason: `${unset.length === 1 ? "Bit" : "Bits"} ${list.format(unset.map(String))} ${unset.length === 1 ? "isn’t" : "aren’t"} set, so I never added it.`,
    };
  }
  if (known) {
    return {
      bits,
      verdict: `Yes, I use ${known}.`,
      reason: `Bits ${list.format(bits.map(String))} are all set.`,
    };
  }
  return {
    bits,
    verdict: "The filter says probably. It’s wrong.",
    reason: `Bits ${list.format(bits.map(String))} are set, but by other tools. That’s a false positive.`,
  };
}

export default function ToolFilter({
  tools,
  articleHref,
}: {
  tools: string[];
  articleHref: string;
}) {
  const [query, setQuery] = useState("");
  const [spoken, setSpoken] = useState("");
  const inputId = useId();

  const filter = useMemo(() => buildFilter(tools), [tools]);
  const answer = useMemo(() => ask(query, filter, tools), [query, filter, tools]);
  const asked = new Set(answer?.bits);

  // The answer changes on every keystroke; announce it once typing settles.
  useEffect(() => {
    const timer = setTimeout(
      () => setSpoken(answer ? `${answer.verdict} ${answer.reason}` : ""),
      600
    );
    return () => clearTimeout(timer);
  }, [answer]);

  return (
    <section aria-label="Ask which tools I use" className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <label htmlFor={inputId} className="font-semibold">
          Do I use it?
        </label>
        <p className="flex text-sm text-muted">
          <span className="py-1.5">Try</span>
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setQuery(example)}
              className="cursor-pointer px-1.5 py-1.5 font-medium text-on hover:underline"
            >
              {example}
            </button>
          ))}
        </p>
      </div>
      <input
        id={inputId}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Type a tool or language"
        maxLength={28}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="mt-2 block h-12 w-full rounded-[10px] border border-edge bg-paper px-4 text-base placeholder:text-muted"
      />

      <div className="bits mt-5" data-asking={answer ? "" : undefined} aria-hidden="true">
        {filter.map((order, i) => (
          <span
            key={i}
            className="bit"
            data-set={order !== -1 ? "" : undefined}
            data-asked={asked.has(i) ? "" : undefined}
            style={order !== -1 ? ({ "--order": order } as React.CSSProperties) : undefined}
          />
        ))}
      </div>

      <div className="mt-5 min-h-[5.25rem] text-[0.9375rem]">
        {answer ? (
          <>
            <p className="font-semibold">{answer.verdict}</p>
            <p className="mt-1 text-muted">{answer.reason}</p>
          </>
        ) : (
          <>
            <p className="font-semibold">This is a real Bloom filter.</p>
            <p className="mt-1 text-muted">
              Each tool I use turns on three of these 256 bits. If any of a
              tool’s bits is off, I don’t use it.{" "}
              <a className="link" href={articleHref}>
                Read how it works
              </a>
            </p>
          </>
        )}
      </div>
      <p className="sr-only" role="status">
        {spoken}
      </p>
    </section>
  );
}
