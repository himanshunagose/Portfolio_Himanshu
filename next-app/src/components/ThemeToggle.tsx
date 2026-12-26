"use client";

export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* Storage can be blocked. The theme still changes for this visit. */
    }
  };
  return (
    <button type="button" className="theme" onClick={toggle}>
      <span className="to-dark">Dark<span className="vh"> mode</span></span>
      <span className="to-light">Light<span className="vh"> mode</span></span>
    </button>
  );
}
