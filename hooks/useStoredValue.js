import { useSyncExternalStore } from "react";

const listeners = new Set();
// Used only when the browser blocks localStorage, so controls still work.
const memory = {};

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return memory[key] ?? null;
  }
}

function write(key, value) {
  memory[key] = value;
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage is blocked: the value lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  // "storage" fires when another tab changes a value.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// Works like useState, but the value is a string kept in localStorage.
// It is null when nothing is saved, and always null on the server.
export function useStoredValue(key) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  return [value, (next) => write(key, next)];
}
