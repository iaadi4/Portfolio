"use client";

import { memo, useEffect, useId, useMemo, useState } from "react";
import { buildFilter, normalize, positions } from "@/lib/bloom";

// One yes, one no, and one that fools the filter.
const EXAMPLES = ["Rust", "COBOL", "Spring"];

const list = new Intl.ListFormat("en", { type: "conjunction" });

type Group = { group: string; items: string[] };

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

/**
 * The filter's 256 bits. They never change, so they are drawn once: pointing
 * at a tool only moves the few markers that sit on top of them.
 */
const Bits = memo(function Bits({ filter }: { filter: number[] }) {
  return (
    <div className="bits">
      {filter.map((order, i) => (
        <span key={i} className="bit" data-set={order !== -1 ? "" : undefined} />
      ))}
    </div>
  );
});

/**
 * The tools I use, and a working Bloom filter built from them. Point at a tool
 * to see the three bits it sets; type anything to test whether it is in the set.
 */
export default function ToolFilter({ groups }: { groups: Group[] }) {
  const [query, setQuery] = useState("");
  const [pointed, setPointed] = useState<string | null>(null);
  const [spoken, setSpoken] = useState("");
  const [columns, setColumns] = useState(64);
  const inputId = useId();

  const tools = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const filter = useMemo(() => buildFilter(tools), [tools]);
  const answer = useMemo(() => ask(query, filter, tools), [query, filter, tools]);
  const set = filter.filter((bit) => bit !== -1).length;

  // A tool under the pointer shows its bits; otherwise the typed question does.
  const shown = useMemo(
    () => (pointed ? positions(normalize(pointed)).sort((a, b) => a - b) : (answer?.bits ?? [])),
    [pointed, answer]
  );
  const probe = shown.join("-");

  // The strip is 64 cells wide, or 32 on a narrow screen.
  useEffect(() => {
    const wide = matchMedia("(min-width: 40rem)");
    const update = () => setColumns(wide.matches ? 64 : 32);
    update();
    wide.addEventListener("change", update);
    return () => wide.removeEventListener("change", update);
  }, []);

  // The answer changes on every keystroke; announce it once typing settles.
  useEffect(() => {
    const timer = setTimeout(
      () => setSpoken(answer ? `${answer.verdict} ${answer.reason}` : ""),
      600
    );
    return () => clearTimeout(timer);
  }, [answer]);

  return (
    <>
      <div className="shelf">
        {groups.map((group) => (
          <div key={group.group}>
            <h3 className="shelf-name">{group.group}</h3>
            <ul>
              {group.items.map((tool) => (
                <li key={tool}>
                  <button
                    type="button"
                    className="tool"
                    onPointerEnter={() => setPointed(tool)}
                    onPointerLeave={() => setPointed(null)}
                    onFocus={() => setPointed(tool)}
                    onBlur={() => setPointed(null)}
                    onClick={() => setQuery(tool)}
                  >
                    {tool}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="filter">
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

        <div className="bit-strip mt-3.5" aria-hidden="true">
          <Bits filter={filter} />
          <div className="bits probes">
            {shown.map((bit) => (
              // Keyed by the whole question, so asking again plays the pulse again.
              <span
                key={`${probe}:${bit}`}
                className="probe"
                data-set={filter[bit] !== -1 ? "" : undefined}
                style={{ gridColumn: (bit % columns) + 1, gridRow: Math.floor(bit / columns) + 1 }}
              />
            ))}
          </div>
        </div>

        <div className="caption mt-3 sm:flex sm:items-start sm:justify-between sm:gap-6">
          <p className="min-h-[2.5rem] text-pretty">
            {pointed ? (
              <>
                <span className="text-ink">{pointed}</span> sets bits{" "}
                {list.format(shown.map(String))}.
              </>
            ) : answer ? (
              <>
                <span className="text-ink">{answer.verdict}</span> {answer.reason}
              </>
            ) : (
              <>
                <span className="text-ink">A real Bloom filter.</span> My {tools.length} tools
                set {set} of its {filter.length} bits. Point at a tool to see its three, or
                ask about one that isn’t there.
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
    </>
  );
}
