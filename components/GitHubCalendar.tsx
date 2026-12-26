import Calendar from "@/components/Calendar";
import CalendarLater from "@/components/CalendarLater";
import { getContributions } from "@/lib/contributions";

export default async function GitHubCalendar() {
  const days = await getContributions();
  if (days.length > 0) return <Calendar days={days} />;

  // Nothing answered. When this is the daily refresh of a page that already
  // has its chart, failing keeps that page in place and Next.js tries again on
  // a later visit. A build has no earlier page to keep, so it ships a chart
  // that the browser fills in.
  const building = process.env.NEXT_PHASE === "phase-production-build";
  if (process.env.NODE_ENV === "production" && !building) {
    throw new Error("No contribution data: keeping the last good page");
  }
  return <CalendarLater />;
}
