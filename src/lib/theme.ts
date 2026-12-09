"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY } from "./theme-script";

export type ThemePref = "light" | "dark" | "system";

const EVENT = "ai-roadmap:theme";

function readPref(): ThemePref {
  try {
    const v = window.localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

/** Gắn/bỏ class `dark` trên <html> theo lựa chọn và theo hệ điều hành. */
export function applyTheme(pref: ThemePref = readPref()) {
  const dark =
    pref === "dark" ||
    (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function setThemePref(pref: ThemePref) {
  try {
    if (pref === "system") window.localStorage.removeItem(THEME_KEY);
    else window.localStorage.setItem(THEME_KEY, pref);
  } catch {
    // Không lưu được (chế độ riêng tư): vẫn áp dụng cho phiên hiện tại.
  }
  applyTheme(pref);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onMedia = () => {
    applyTheme();
    cb();
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onMedia);
  media.addEventListener("change", onMedia);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onMedia);
    media.removeEventListener("change", onMedia);
  };
}

/** Lựa chọn giao diện hiện tại; `null` khi render trên server. */
export function useThemePref(): ThemePref | null {
  return useSyncExternalStore(subscribe, readPref, () => null);
}
