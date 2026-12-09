"use client";

import { setThemePref, useThemePref, type ThemePref } from "@/lib/theme";

const OPTIONS: { value: ThemePref; label: string; icon: string }[] = [
  { value: "light", label: "Sáng", icon: "☀" },
  { value: "dark", label: "Tối", icon: "☾" },
  { value: "system", label: "Theo hệ thống", icon: "◐" },
];

/** Chọn giao diện Sáng / Tối / Theo hệ thống. */
export function ThemeToggle() {
  const pref = useThemePref();
  return (
    <div
      role="group"
      aria-label="Giao diện"
      className="inline-flex rounded-lg border border-neutral-300 p-0.5 dark:border-neutral-700"
    >
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          title={o.label}
          aria-label={o.label}
          aria-pressed={pref === o.value}
          onClick={() => setThemePref(o.value)}
          className="rounded-md px-2 py-0.5 text-sm text-neutral-600 hover:bg-neutral-100 aria-pressed:bg-neutral-200 aria-pressed:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:aria-pressed:bg-neutral-700 dark:aria-pressed:text-white"
        >
          <span aria-hidden="true">{o.icon}</span>
        </button>
      ))}
    </div>
  );
}
