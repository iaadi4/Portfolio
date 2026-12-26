"use client";

import { MoonIcon, SunIcon } from "@/components/icons";
import { switchTheme } from "@/lib/theme";

/**
 * CSS decides which icon shows, so nothing here depends on state that the
 * server can't know.
 */
export default function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={switchTheme}
      className="icon-button theme-toggle js-only"
      aria-label="Switch between light and dark"
    >
      <MoonIcon size={18} className="moon" />
      <SunIcon size={18} className="sun" />
    </button>
  );
}
