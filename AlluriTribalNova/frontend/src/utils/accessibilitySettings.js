export function applyAccessibilitySettings(settings = {}) {
  const root = document.documentElement;
  const theme = settings.theme || "system";
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  root.classList.toggle("dark", theme === "dark" || (theme === "system" && systemPrefersDark));
  root.dataset.textSize = settings.textSize || "normal";
}

