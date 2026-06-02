"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type AppTheme = "industrial-dark" | "industrial-light";

const THEME_KEY = "deerflow.theme";
const DEFAULT_THEME: AppTheme = "industrial-dark";

const ThemeCtx = createContext<{
  appTheme: AppTheme;
  setAppTheme: (t: AppTheme) => void;
} | null>(null);

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [appTheme, setAppThemeState] = useState<AppTheme>(DEFAULT_THEME);

  useEffect(() => {
    const stored = localStorage.getItem(THEME_KEY);
    if (
      stored === "industrial-dark" ||
      stored === "industrial-light"
    ) {
      setAppThemeState(stored);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = appTheme;
    localStorage.setItem(THEME_KEY, appTheme);
  }, [appTheme]);

  return (
    <ThemeCtx.Provider value={{ appTheme, setAppTheme: setAppThemeState }}>
      {children}
    </ThemeCtx.Provider>
  );
}

export function useAppTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }
  return ctx;
}
