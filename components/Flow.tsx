import type { Flow as FlowData } from "@/lib/data";

/** The same drawing in words, for anyone who can't see it. */
function inWords({ rows, links = [] }: FlowData): string {
  const names = (row: FlowData["rows"][number]) => row.map(([, name]) => name).join(", then ");
  const main = rows[0];
  const sides = links.map(({ row, from, to }) => {
    const left = main.find(([col]) => col === from)?.[1];
    const back = to ? main.find(([col]) => col === to)?.[1] : null;
    return `From ${left}: ${names(rows[row])}${back ? `, then ${back}` : ""}.`;
  });
  return [`${names(main)}.`, ...new Set(sides)].join(" ");
}

/**
 * A line with a stop for every step data takes through a project. Side lines
 * leave the main one at a stop and drop to a row of their own.
 */
export default function Flow({ flow }: { flow: FlowData }) {
  const { cols, rows, links = [] } = flow;
  const last = rows[0][rows[0].length - 1];

  return (
    <div
      className="flow"
      role="img"
      aria-label={inWords(flow)}
      style={{ "--cols": cols - 1, "--all": cols } as React.CSSProperties}
    >
      {rows.map((row, r) =>
        row.map(([col, name], i) => (
          <span key={`${r}-${col}`} className="contents">
            {/* The stretch of line that arrives at this stop */}
            {i > 0 && (
              <i className="flow-line" style={{ gridRow: r + 1, gridColumn: `${row[i - 1][0]} / ${col}` }} />
            )}
            <span
              className="stop"
              data-end={r === 0 && col === last[0] ? "" : undefined}
              style={{ gridRow: r + 1, gridColumn: col }}
            >
              {name}
            </span>
          </span>
        ))
      )}

      <i className="flow-pulse" style={{ gridRow: 1, gridColumn: `${rows[0][0][0]} / ${last[0]}` }} />

      {links.map(({ row, from, to }) => {
        const side = rows[row];
        const down = { gridRow: `2 / ${row + 2}`, gridColumn: `${from} / ${side[0][0]}` };
        const up = to && { gridRow: `2 / ${row + 2}`, gridColumn: `${side[side.length - 1][0]} / ${to}` };
        return (
          <span key={row} className="contents">
            <i className="flow-fork" style={down} />
            {up && <i className="flow-join" style={up} />}
          </span>
        );
      })}
    </div>
  );
}
