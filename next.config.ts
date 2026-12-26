import { execSync } from "node:child_process";
import type { NextConfig } from "next";

/** The date of the commit being built, for the footer; the build date if git isn't there. */
function lastCommitDate(): string {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const date = execSync("git log -1 --format=%cs", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today;
  } catch {
    return today;
  }
}

const nextConfig: NextConfig = {
  env: { LAST_UPDATED: lastCommitDate() },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }],
  },
};

export default nextConfig;
