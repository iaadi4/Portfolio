import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="frame flex min-h-dvh flex-col justify-center">
      <h1 className="text-xl font-medium tracking-[-0.02em]">Definitely not here.</h1>
      <p className="mt-2 text-muted">
        There’s no page at this address. Bloom filters are never wrong about that.
      </p>
      <p className="mt-5">
        <Link className="link" href="/">
          Go to the home page
        </Link>
      </p>
    </main>
  );
}
