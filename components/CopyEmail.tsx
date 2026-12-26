"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";

export default function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2200);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="copy-button js-only"
        aria-label="Copy email address"
        title="Copy email address"
      >
        {state === "copied" ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
      </button>
      <span className="sr-only" role="status">
        {state === "copied" && "Address copied"}
        {state === "failed" && `Couldn’t copy. The address is ${email}`}
      </span>
    </>
  );
}
