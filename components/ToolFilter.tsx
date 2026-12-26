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
    reason: `Other tools set bits ${list.format(bits.map(String))}. That’s a false positive.`,
  };
}

export default function ToolFilter({ tools }: { tools: string[] }) {
  const [query, setQuery] = useState("");
  const [spoken, setSpoken] = useState("");
  const inputId = useId();

  const filter = useMemo(() => buildFilter(tools), [tools]);
  const answer = useMemo(() => ask(query, filter, tools), [query, filter, tools]);
  const asked = new Set(answer?.bits);
  const set = filter.filter((bit) => bit !== -1).length;

  // The answer changes on every keystroke; announce it once typing settles.
  useEffect(() => {
    const timer = setTimeout(
      () => setSpoken(answer ? `${answer.verdict} ${answer.reason}` : ""),
      600
    );
    return () => clearTimeout(timer);
  }, [answer]);

  return (
    <div className="mt-5">
      <div className="js-only flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <label htmlFor={inputId}>Do I use it? Ask the filter.</label>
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
          className="ask"
        />
      </div>

      <div className="bits mt-3.5" aria-hidden="true">
        {filter.map((order, i) => (
          <span
            key={i}
            className="bit"
            data-set={order !== -1 ? "" : undefined}
            data-asked={asked.has(i) ? "" : undefined}
          />
        ))}
      </div>

      <div className="caption mt-3 sm:flex sm:items-start sm:justify-between sm:gap-6">
        <p className="min-h-[2.5rem] text-balance">
          {answer ? (
            <>
              <span className="text-ink">{answer.verdict}</span> {answer.reason}
            </>
          ) : (
            <>
              <span className="text-ink">A real Bloom filter.</span> My {tools.length} tools
              set {set} of its {filter.length} bits. If any of a tool’s three bits is off, I
              don’t use it.
            </>
          )}
        </p>
        <p className="js-only flex shrink-0 gap-3 max-sm:mt-1">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setQuery(example)}
              className="try"
            >
              Try {example}
            </button>
          ))}
        </p>
      </div>
      <p className="sr-only" role="status">
        {spoken}
      </p>
    </div>
  );
}
