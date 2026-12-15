import { useEffect } from "react";
import type { Theme } from "../types";

export function useTheme(theme: Theme, setTheme: (t: Theme) => void) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#121a17" : "#1f7a5c");
  }, [theme]);

  const toggle = () => setTheme(theme === "dark" ? "light" : "dark");
  return { toggle };
}
