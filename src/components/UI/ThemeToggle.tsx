import { useState, useEffect, memo } from "react";
import { THEME_KEYS } from "../../constants/editor";

const ThemeToggle = memo(() => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check for saved theme preference or default to system preference
    const savedTheme = localStorage.getItem(THEME_KEYS.STORAGE_KEY);
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    // Use saved theme if available, otherwise use system preference
    const shouldUseDark =
      savedTheme === THEME_KEYS.DARK || (savedTheme === null && prefersDark);

    setIsDark(shouldUseDark);

    if (shouldUseDark) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }

    // Listen for system theme changes when no saved preference exists
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      if (localStorage.getItem(THEME_KEYS.STORAGE_KEY) === null) {
        setIsDark(e.matches);
        if (e.matches) {
          document.body.classList.add("dark");
        } else {
          document.body.classList.remove("dark");
        }
      }
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);

    if (newIsDark) {
      document.body.classList.add("dark");
      localStorage.setItem(THEME_KEYS.STORAGE_KEY, THEME_KEYS.DARK);
    } else {
      document.body.classList.remove("dark");
      localStorage.setItem(THEME_KEYS.STORAGE_KEY, THEME_KEYS.LIGHT);
    }
  };

  return (
    <button
      id="theme-toggle"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      {isDark ? "☀️" : "🌙"}
    </button>
  );
});

ThemeToggle.displayName = "ThemeToggle";

export default ThemeToggle;
