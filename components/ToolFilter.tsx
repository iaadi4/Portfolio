"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { BITS, buildFilter, normalize, positions } from "@/lib/bloom";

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
    <section aria-label="Ask which tools I use" className="mt-12 sm:mt-14">
      <div className="bits" data-asking={answer ? "" : undefined} aria-hidden="true">
        {Array.from({ length: BITS }, (_, i) => (
          <span
            key={i}
            className="bit"
            data-set={filter[i] !== -1 ? "" : undefined}
            data-asked={asked.has(i) ? "" : undefined}
            style={
              filter[i] !== -1
                ? ({ "--order": filter[i] } as React.CSSProperties)
                : undefined
            }
          />
        ))}
      </div>

      <div className="mt-6 grid gap-x-12 gap-y-5 sm:mt-8 sm:grid-cols-2">
        <div>
          <label htmlFor={inputId} className="block font-medium">
            Do I use it? Ask the filter.
          </label>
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
            className="mt-3 block h-12 w-full rounded-lg border border-edge bg-white px-4 text-base placeholder:text-muted"
          />
          <p className="mt-2 flex flex-wrap items-center gap-x-1 text-sm text-muted">
            Try
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setQuery(example)}
                className="link cursor-pointer px-1.5 py-1.5"
              >
                {example}
              </button>
            ))}
          </p>
        </div>

        <div className="min-h-28">
          {answer ? (
            <>
              <p className="font-medium">{answer.verdict}</p>
              <p className="mt-3 max-w-[44ch] text-muted">{answer.reason}</p>
            </>
          ) : (
            <>
              <p className="font-medium">This is a real Bloom filter.</p>
              <p className="mt-3 max-w-[44ch] text-muted">
                Each tool I use turns on three of these 256 bits. If any of a
                tool’s bits is off, I don’t use it.{" "}
                <a className="link" href={articleHref}>
                  I wrote about why that’s useful
                </a>
                .
              </p>
            </>
          )}
        </div>
      </div>
      <p className="sr-only" role="status">
        {spoken}
      </p>
    </section>
  );
}
