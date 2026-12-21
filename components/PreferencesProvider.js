"use client";

import {
  createContext,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";
import { useStoredValue } from "@/hooks/useStoredValue";

export const PreferencesContext = createContext(null);

const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribeToSystemTheme(listener) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function getSystemTheme() {
  return window.matchMedia(DARK_QUERY).matches ? "night" : "day";
}

export default function PreferencesProvider({ children }) {
  const [savedTheme, setTheme] = useStoredValue("theme");
  const [savedRecruiter, setSavedRecruiter] = useStoredValue("recruiter");
  // null on the server, where the visitor's system setting is unknown
  const systemTheme = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemTheme,
    () => null,
  );

  const hasSavedTheme = savedTheme === "day" || savedTheme === "night";
  const theme = hasSavedTheme ? savedTheme : systemTheme;
  // Recruiter view is the default until the ride is built.
  const recruiter = savedRecruiter !== "off";

  // CSS reads these attributes. A script in layout.js sets them before the
  // first paint; this keeps them up to date afterwards.
  useLayoutEffect(() => {
    if (!theme) return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.view = recruiter ? "recruiter" : "ride";
  }, [theme, recruiter]);

  const preferences = {
    theme,
    setTheme,
    recruiter,
    setRecruiter: (on) => setSavedRecruiter(on ? "on" : "off"),
  };

  return (
    <PreferencesContext value={preferences}>{children}</PreferencesContext>
  );
}
