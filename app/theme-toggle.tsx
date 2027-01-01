"use client";

export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  }
  return <button type="button" onClick={toggle} aria-label="Switch light or dark mode" className="rounded-full border border-line px-3 py-2">◐</button>;
}
