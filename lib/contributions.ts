import { GITHUB_USER } from "@/lib/data";

export type Day = { date: string; count: number; level: number };

const DAY = 86_400;
const WAIT = 8000; // milliseconds before giving up on one request

/** A public mirror of the calendar, as JSON. Browsers may read it too. */
export const MIRROR = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`;

/** Keeps only what looks like a day, so a changed source can't put nonsense on the page. */
export function readDays(json: unknown): Day[] {
  const list = (json as { contributions?: unknown })?.contributions;
  if (!Array.isArray(list)) return [];
  return list.filter(
    (d): d is Day =>
      typeof d?.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(d.date) &&
      Number.isInteger(d.count) &&
      Number.isInteger(d.level)
  );
}

/**
 * Reads the calendar out of the HTML that github.com serves for a profile.
 * Each day is a cell carrying its date and shade, and a tooltip with its count.
 * Anything unexpected gives an empty list instead of a wrong chart.
 */
export function parseCalendar(html: string): Day[] {
  const counts = new Map<string, number>();
  for (const [, id, text] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g
  )) {
    const found = /^\s*([\d,]+)\s+contribution/.exec(text);
    counts.set(id, found ? Number(found[1].replace(/,/g, "")) : 0);
  }

  const days: Day[] = [];
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]*"[^>]*>/g)) {
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(cell)?.[1];
    const id = /\bid="([^"]+)"/.exec(cell)?.[1];
    const level = /\bdata-level="(\d)"/.exec(cell)?.[1];
    const count = id === undefined ? undefined : counts.get(id);
    if (!date || level === undefined || count === undefined) return [];
    // A shaded day with no count means the tooltips have changed their wording.
    if (Number(level) > 0 !== count > 0) return [];
    days.push({ date, count, level: Number(level) });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

const options = { next: { revalidate: DAY } };

async function fromGitHub(): Promise<Day[]> {
  const res = await fetch(`https://github.com/users/${GITHUB_USER}/contributions`, {
    ...options,
    headers: { "x-requested-with": "XMLHttpRequest" },
    signal: AbortSignal.timeout(WAIT),
  });
  if (!res.ok) throw new Error(`github.com answered ${res.status}`);
  return parseCalendar(await res.text());
}

async function fromMirror(): Promise<Day[]> {
  const res = await fetch(MIRROR, { ...options, signal: AbortSignal.timeout(WAIT) });
  if (!res.ok) throw new Error(`The mirror answered ${res.status}`);
  return readDays(await res.json());
}

/**
 * The past year of contributions, oldest first, or an empty list. GitHub is
 * asked first and the mirror second, each twice: one slow answer during a
 * build used to leave the page without its chart for a day.
 */
export async function getContributions(): Promise<Day[]> {
  for (const source of [fromGitHub, fromMirror]) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const days = await source();
        if (days.length >= 300) return days;
      } catch {
        // Try again, then the other source.
      }
    }
  }
  return [];
}
