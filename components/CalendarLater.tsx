"use client";

import { useEffect, useState } from "react";
import Calendar from "@/components/Calendar";
import { MIRROR, readDays, type Day } from "@/lib/contributions";

const UNAVAILABLE =
  "The chart isn’t available right now. My profile on GitHub has the same activity.";

/**
 * Stands in when the server had no data for the chart: the browser asks for
 * it instead. An empty grid holds the space in the meantime.
 */
export default function CalendarLater() {
  const [days, setDays] = useState<Day[] | "waiting" | "failed">("waiting");

  useEffect(() => {
    const request = new AbortController();
    fetch(MIRROR, { signal: request.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json) => {
        const found = readDays(json);
        setDays(found.length > 0 ? found : "failed");
      })
      .catch(() => {
        if (!request.signal.aborted) setDays("failed");
      });
    return () => request.abort();
  }, []);

  if (Array.isArray(days)) return <Calendar days={days} />;
  if (days === "failed") return <p className="caption">{UNAVAILABLE}</p>;

  return (
    <>
      <div className="weeks" aria-hidden="true">
        {Array.from({ length: 53 }, (_, i) => (
          <div key={i} className="week">
            {Array.from({ length: 7 }, (_, j) => (
              <span key={j} className="day" />
            ))}
          </div>
        ))}
      </div>
      <p className="caption js-only mt-3">Loading the past year…</p>
      <noscript>
        <p className="caption mt-3">{UNAVAILABLE}</p>
      </noscript>
    </>
  );
}
