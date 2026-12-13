"use client";

import { Moon, Sun } from "lucide-react";

function switchTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Private browsing can block storage. The switch still works until the page is reloaded.
  }
}

/** Both states are in the page and CSS shows the right one, so nothing flickers while the page loads. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={switchTheme}
      className={`flex size-11 items-center justify-center rounded-full text-label-2 transition-colors hover:bg-fill hover:text-label ${className}`}
    >
      <span className="only-dark">
        <Sun size={18} aria-hidden="true" />
        <span className="sr-only">Use light theme</span>
      </span>
      <span className="only-light">
        <Moon size={18} aria-hidden="true" />
        <span className="sr-only">Use dark theme</span>
      </span>
    </button>
  );
}
