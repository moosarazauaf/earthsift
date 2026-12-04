/**
 * Light or dark interface: the visitor's choice, kept in this browser, or their
 * device's setting. It is <html data-theme>, which design.css reads; index.html
 * sets it before first paint so the page never flashes the wrong theme.
 */
export type ThemeChoice = "system" | "light" | "dark";
const KEY = "earthsift.theme";
const META = { light: "#ffffff", dark: "#141518" } as const;

export function readChoice(): ThemeChoice {
  try { const v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : "system"; } catch { return "system"; }
}

const deviceDark = () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;

/** The theme a choice comes to on this device. */
export const resolve = (choice: ThemeChoice, dark = deviceDark()): "light" | "dark" => (choice === "system" ? (dark ? "dark" : "light") : choice);

export function applyTheme(choice: ThemeChoice): void {
  const theme = resolve(choice);
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META[theme]);
  try { if (choice === "system") localStorage.removeItem(KEY); else localStorage.setItem(KEY, choice); } catch { /* private window: the choice lasts this visit */ }
}

/** Follows the device while the choice is "system"; returns a function that stops following. */
export function followDevice(getChoice: () => ThemeChoice): () => void {
  const query = window.matchMedia?.("(prefers-color-scheme: dark)");
  const onChange = () => { if (getChoice() === "system") applyTheme("system"); };
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}
