import type { Day } from "@/lib/contributions";

const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const longDate = (date: string) =>
  utc(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

/** Columns are weeks starting Sunday; the first is padded if it is partial. */
function toWeeks(days: Day[]): (Day | null)[][] {
  const cells: (Day | null)[] = [
    ...new Array<null>(utc(days[0].date).getUTCDay()).fill(null),
    ...days,
  ];
  const weeks: (Day | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** A year of GitHub activity: a column a week, a cell a day. */
export default function Calendar({ days }: { days: Day[] }) {
  const weeks = toWeeks(days);
  const total = days.reduce((sum, d) => sum + d.count, 0).toLocaleString("en-US");
  const active = days.filter((d) => d.count > 0).length;
  let run = 0;
  let streak = 0;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    streak = Math.max(streak, run);
  }

  return (
    <>
      <div
        className="weeks"
        role="img"
        aria-label={`${total} GitHub contributions in the past year`}
      >
        {weeks.map((week, i) => (
          <div key={i} className="week">
            {week.map((day, j) =>
              day ? (
                <span
                  key={j}
                  className="day"
                  data-level={day.level}
                  title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${longDate(day.date)}`}
                />
              ) : (
                <span key={j} className="aspect-square" />
              )
            )}
          </div>
        ))}
      </div>
      <div className="caption mt-3 flex flex-wrap justify-between gap-x-6">
        <p>
          <span className="text-ink">{total} contributions</span> in the past year
        </p>
        <p>
          Active on {active} days, {streak} in a row at best
        </p>
      </div>
    </>
  );
}
