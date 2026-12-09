"use client";

import { useSyncExternalStore } from "react";
import type { UserState } from "@/types";
import { loadUserState, saveUserState, STORAGE_KEY } from "./storage";

type Listener = () => void;

let state: UserState | null = null;
const listeners = new Set<Listener>();

function browserStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function emit() {
  for (const l of listeners) l();
}

function onStorage(e: StorageEvent) {
  // Đồng bộ khi người dùng mở nhiều tab.
  if (e.key !== STORAGE_KEY) return;
  state = loadUserState(browserStorage());
  emit();
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): UserState {
  if (state === null) state = loadUserState(browserStorage());
  return state;
}

function getServerSnapshot(): null {
  return null;
}

/** Cập nhật trạng thái bằng một hàm thuần và lưu ngay vào localStorage. */
export function updateUserState(updater: (s: UserState) => UserState) {
  state = updater(getSnapshot());
  saveUserState(browserStorage(), state);
  emit();
}

/**
 * Trạng thái người dùng phía client. Trả về `null` khi render trên server
 * và trong lần hydrate đầu tiên (chưa đọc được localStorage).
 */
export function useUserState(): UserState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
