/**
 * The theme follows the system until someone picks one. The choice is kept in
 * localStorage and applied before first paint by the script in app/layout.tsx.
 */
export function switchTheme(): void {
  const root = document.documentElement;
  const current =
    root.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  root.dataset.theme = next;

  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private mode: the choice just won't outlive the page.
  }
}
