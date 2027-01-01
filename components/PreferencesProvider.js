"use client";

import {
  createContext,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
} from "react";
import { setLevels } from "@/hooks/useSound";
import { useStoredValue } from "@/hooks/useStoredValue";

export const PreferencesContext = createContext(null);

const DARK_QUERY = "(prefers-color-scheme: dark)";

const DEFAULT_SOUND = { master: 80, ambience: 60, effects: 80, muted: false };

// Sound settings are saved as one JSON string. Bad or missing values fall back
// to the defaults.
function parseSound(saved) {
  const sound = { ...DEFAULT_SOUND };
  try {
    const parsed = JSON.parse(saved);
    for (const key in sound) {
      if (typeof parsed[key] === typeof sound[key]) sound[key] = parsed[key];
    }
  } catch {}
  return sound;
}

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
  const [savedSound, setSavedSound] = useStoredValue("sound");
  const [savedHasRidden, setSavedHasRidden] = useStoredValue("hasRidden");
  // null on the server, where the visitor's system setting is unknown
  const systemTheme = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemTheme,
    () => null,
  );

  const hasSavedTheme = savedTheme === "day" || savedTheme === "night";
  const theme = hasSavedTheme ? savedTheme : systemTheme;
  // New visitors start in the ride; recruiter view is a choice they make.
  const recruiter = savedRecruiter === "on";
  // Whether this visitor has been through the fare gate before
  const hasRidden = savedHasRidden === "yes";

  // CSS reads these attributes. A script in layout.js sets them before the
  // first paint; this keeps them up to date afterwards.
  useLayoutEffect(() => {
    if (!theme) return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.view = recruiter ? "recruiter" : "ride";
  }, [theme, recruiter]);

  // The sound's volumes follow the panel. Muting or the recruiter page
  // silences everything, including sounds already playing.
  const sound = parseSound(savedSound);
  const silent = sound.muted || recruiter;
  useEffect(() => {
    setLevels({
      master: silent ? 0 : sound.master / 100,
      ambience: sound.ambience / 100,
      effects: sound.effects / 100,
    });
  }, [silent, sound.master, sound.ambience, sound.effects]);

  const preferences = {
    theme,
    setTheme,
    recruiter,
    setRecruiter: (on) => setSavedRecruiter(on ? "on" : "off"),
    hasRidden,
    setHasRidden: (ridden) => setSavedHasRidden(ridden ? "yes" : "no"),
    sound,
    setSound: (sound) => setSavedSound(JSON.stringify(sound)),
  };

  return (
    <PreferencesContext value={preferences}>{children}</PreferencesContext>
  );
}
