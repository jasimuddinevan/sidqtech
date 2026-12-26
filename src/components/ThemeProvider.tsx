"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

export type ThemeMode = "dark" | "light";

const STORAGE_KEY = "vx_theme";
const listeners = new Set<() => void>();

function readCurrentTheme(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerSnapshot(): ThemeMode {
  return "dark";
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      const next: ThemeMode = e.newValue === "light" ? "light" : "dark";
      applyThemeToDom(next, false);
      callback();
    }
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function applyThemeToDom(mode: ThemeMode, persist = true): void {
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("light", mode === "light");

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", mode);
  }

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }
}

export function toggleSiteTheme(): void {
  const current = readCurrentTheme();
  const next: ThemeMode = current === "dark" ? "light" : "dark";
  applyThemeToDom(next, true);
  listeners.forEach((fn) => fn());
}

export function useTheme(): ThemeMode {
  return useSyncExternalStore(subscribe, readCurrentTheme, getServerSnapshot);
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleSiteTheme}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
      className={`theme-toggle-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/12 bg-white/[0.04] text-stone-200 transition hover:border-amber-300/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${className}`}
    >
      {isLight ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
