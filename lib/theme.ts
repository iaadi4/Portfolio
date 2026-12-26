/**
 * The theme follows the system until someone picks one. The choice is kept in
 * localStorage and applied before first paint by the script in app/layout.tsx.
 */
export function switchTheme(): void {
  const root = document.documentElement;
  const current =
    root.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  const apply = () => {
    root.dataset.theme = next;
  };

  // Cross-fade where the browser can; otherwise the change is immediate.
  if ("startViewTransition" in document && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.startViewTransition(apply);
  } else {
    apply();
  }

  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private mode: the choice just won't outlive the page.
  }
}
