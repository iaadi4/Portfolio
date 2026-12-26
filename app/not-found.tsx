import type { Metadata } from "next";
import Link from "next/link";
import Flow from "@/components/Flow";
import { SITE_URL } from "@/lib/data";

export const metadata: Metadata = { title: "Page not found" };

const host = new URL(SITE_URL).host.replace("www.", "");

export default function NotFound() {
  return (
    <main className="frame lost">
      <Flow flow={{ cols: 3, rows: [[[1, "You"], [2, host], [3, "Nothing here"]]] }} />
      <h1 className="statement">This line ends here.</h1>
      <p className="mt-4 text-muted">There’s no page at this address.</p>
      <p className="mt-7">
        <Link className="button button-solid" href="/">
          Go to the home page
        </Link>
      </p>
    </main>
  );
}
