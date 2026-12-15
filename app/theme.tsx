"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

import { themeColors, themeKey as key } from "./theme-script";

type Theme = "light" | "dark";
function current(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}
function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", themeColors[theme]));
  window.dispatchEvent(new Event(key));
}

export function useTheme() {
  const [theme, set] = useState<Theme>("light");
  useEffect(() => {
    const sync = () => set(current());
    // The inline script runs before the theme-color tags exist; align them now.
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", themeColors[current()]));
    const system = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      let saved = null;
      try {
        saved = localStorage.getItem(key);
      } catch {}
      if (!saved) apply(system.matches ? "dark" : "light");
    };
    sync();
    window.addEventListener(key, sync);
    system.addEventListener("change", follow);
    return () => {
      window.removeEventListener(key, sync);
      system.removeEventListener("change", follow);
    };
  }, []);
  return theme;
}

export function ThemeToggle() {
  const theme = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      className="light"
      aria-label={dark ? "Switch to daylight" : "Switch to moonlight"}
      onClick={() => {
        const next = dark ? "light" : "dark";
        try {
          localStorage.setItem(key, next);
        } catch {}
        apply(next);
      }}
    >
      {dark ? <Sun size={20} /> : <Moon size={19} />}
    </button>
  );
}
