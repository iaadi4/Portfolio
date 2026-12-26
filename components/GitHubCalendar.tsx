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
const monthOf = (date: string) =>
  utc(date).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
const longDate = (date: string) =>
  utc(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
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
  const profile = `https://github.com/${GITHUB_USER}`;

  if (days.length === 0) {
    return (
      <p className="text-muted">
        The activity chart isn’t available right now.{" "}
        <a className="link" href={profile}>
          See my activity on GitHub
        </a>
        .
      </p>
    );
  }

  const weeks = toWeeks(days);
  const active = days.filter((d) => d.count > 0).length;
  const best = days.reduce((a, b) => (b.count > a.count ? b : a));
  const total = days.reduce((sum, d) => sum + d.count, 0).toLocaleString("en-US");
  // Small screens drop the older half instead of shrinking or scrolling.
  const firstRecent = weeks.length - 26;
  const starts = weeks.map((week) => monthOf(week.find((d) => d !== null)!.date));

  return (
    <div className="panel p-5 sm:p-8">
      <p className="text-xl font-semibold tracking-tight">
        {total} contributions in the last year
      </p>
      <p className="mt-1 max-w-[70ch] text-muted">
        On {active} different days. The busiest was {longDate(best.date)}, with {best.count}.{" "}
        <span className="sm:hidden">The chart shows the most recent six months. </span>
        <a className="link" href={profile}>
          See my GitHub
        </a>
      </p>
      <div className="weeks mt-6" role="img" aria-label={`${total} GitHub contributions in the last year`}>
        {weeks.map((week, i) => {
          // Label a month's first full column, leaving room for the text.
          const label = i > 0 && starts[i] !== starts[i - 1] && i < weeks.length - 1;
          return (
            <div key={i} className={i < firstRecent ? "week max-sm:hidden" : "week"}>
              <span className="h-5 w-0 whitespace-nowrap text-xs text-muted">
                {label ? starts[i] : ""}
              </span>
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
          );
        })}
      </div>
    </div>
  );
}
