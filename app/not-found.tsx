import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[60rem] flex-col justify-center px-5 sm:px-8">
      <h1 className="text-[clamp(2.25rem,5.9vw,3.375rem)] leading-[1.08] font-medium tracking-[-0.035em]">
        Definitely not here.
      </h1>
      <p className="mt-6 max-w-[50ch] text-lg text-muted">
        There’s no page at this address. Bloom filters are never wrong about that.
      </p>
      <p className="mt-6">
        <Link className="link" href="/">
          Go to the home page
        </Link>
      </p>
    </main>
  );
}
