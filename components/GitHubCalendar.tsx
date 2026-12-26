import { GITHUB_USER } from "@/lib/data";

type Day = { date: string; count: number; level: number };

const DAY = 86_400;

async function getContributions(): Promise<Day[]> {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`,
      { next: { revalidate: DAY }, signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) return [];
    const json: { contributions?: Day[] } = await res.json();
    return json.contributions ?? [];
  } catch {
    return [];
  }
}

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

export default async function GitHubCalendar() {
  const days = await getContributions();

  if (days.length === 0) {
    return (
      <p className="caption mt-2">
        The chart isn’t available right now. My profile on GitHub has the same activity.
      </p>
    );
  }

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
        className="weeks mt-2"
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
