const THEME_KEY = "hirely_theme"; // "light" | "dark" | "system"

export function getStoredTheme() {
  return localStorage.getItem(THEME_KEY) || "dark"; // dark by default
}

export function setStoredTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

export function systemPrefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveTheme(theme) {
  return theme === "system" ? (systemPrefersDark() ? "dark" : "light") : theme;
}

export function applyTheme(theme) {
  const resolved = resolveTheme(theme);
  document.documentElement.classList.toggle("dark", resolved === "dark");
  return resolved;
}
