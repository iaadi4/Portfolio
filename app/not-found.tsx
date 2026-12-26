import type { Metadata } from "next";
import Link from "next/link";
import BitField from "@/components/BitField";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="relative isolate overflow-x-clip">
      <BitField />
      <main className="frame flex min-h-dvh flex-col justify-center">
        <h1 className="statement">Definitely not here.</h1>
        <p className="mt-3 text-muted">
          There’s no page at this address. Bloom filters are never wrong about that.
        </p>
        <p className="mt-6">
          <Link className="button" href="/">
            Go to the home page
          </Link>
        </p>
      </main>
    </div>
  );
}
