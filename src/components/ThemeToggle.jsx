import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event) => setSystemDark(event.matches);
    preference.addEventListener("change", onChange);
    return () => preference.removeEventListener("change", onChange);
  }, []);

  const isDark = theme ? theme === "dark" : systemDark;

  function toggleTheme() {
    const next = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem("job-portal-theme", next);
    } catch {
      // The selected theme still applies for the current page.
    }
  }

  return (
    <button
      type="button"
      aria-label="Dark mode"
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
      className="fixed bottom-4 right-4 z-40 grid size-11 place-items-center rounded-full border border-line bg-panel text-fg shadow-lg shadow-black/10 transition-colors hover:bg-raised"
    >
      {isDark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}
