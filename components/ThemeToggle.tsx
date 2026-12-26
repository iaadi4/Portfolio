"use client";

import { MoonIcon, SunIcon } from "@/components/icons";

/**
 * The theme follows the system until someone picks one; the choice is then
 * kept in localStorage and applied before first paint by the script in
 * app/layout.tsx. CSS decides which icon shows, so nothing here depends on
 * state that the server can't know.
 */
export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const current =
      root.dataset.theme ??
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private mode: the choice just won't outlive the page.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="icon-button theme-toggle js-only"
      aria-label="Switch between light and dark"
    >
      <MoonIcon size={18} className="moon" />
      <SunIcon size={18} className="sun" />
    </button>
  );
}
