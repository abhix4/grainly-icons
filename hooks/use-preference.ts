"use client";

import { useCallback, useSyncExternalStore } from "react";

// Still allow changes for this tab if storage is disabled.
const temporary = new Map<string, string>();
const eventName = "grainly:preference";

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(eventName, notify);
  };
}

export function usePreference(key: string, fallback: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => {
      if (temporary.has(key)) return temporary.get(key)!;
      try {
        return localStorage.getItem(key) ?? fallback;
      } catch {
        return fallback;
      }
    },
    () => fallback,
  );

  const save = useCallback(
    (next: string) => {
      try {
        localStorage.setItem(key, next);
        temporary.delete(key);
      } catch {
        temporary.set(key, next);
      }
      window.dispatchEvent(new Event(eventName));
    },
    [key],
  );

  return [value, save] as const;
}
