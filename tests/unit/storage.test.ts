import { describe, expect, it } from "vitest";
import { setDayStatus, setNote, toggleChecklist } from "@/lib/progress";
import {
  createDefaultState,
  loadUserState,
  parseUserState,
  saveUserState,
  STORAGE_KEY,
} from "@/lib/storage";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    data,
  };
}

describe("storage", () => {
  it("round-trips state through storage", () => {
    let s = { ...createDefaultState(), startDate: "2027-01-01", shiftDays: 2 };
    s = setNote(toggleChecklist(setDayStatus(s, 5, "done"), 5, "output"), 5, "# Hi");
    const storage = memoryStorage();
    expect(saveUserState(storage, s)).toBe(true);
    expect(loadUserState(storage)).toEqual(s);
  });

  it("falls back to defaults on missing, corrupt or invalid data", () => {
    expect(loadUserState(undefined)).toEqual(createDefaultState());
    expect(loadUserState(memoryStorage())).toEqual(createDefaultState());
    expect(loadUserState(memoryStorage({ [STORAGE_KEY]: "{not json" }))).toEqual(
      createDefaultState(),
    );
    expect(loadUserState(memoryStorage({ [STORAGE_KEY]: JSON.stringify({ track: "x" }) }))).toEqual(
      createDefaultState(),
    );
  });

  it("survives storage that throws", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(loadUserState(broken)).toEqual(createDefaultState());
    expect(saveUserState(broken, createDefaultState())).toBe(false);
  });

  it("fills missing fields with defaults", () => {
    expect(parseUserState({ startDate: "2027-03-01" })).toEqual({
      ...createDefaultState(),
      startDate: "2027-03-01",
    });
  });

  it.each([
    ["not an object", []],
    ["bad date", { startDate: "2027-13-01" }],
    ["bad status", { progress: { 1: { status: "finished" } } }],
    ["bad day key", { progress: { abc: { status: "done" } } }],
    ["bad checklist", { checklist: { 1: { learn: "yes", practice: false, output: false } } }],
    ["bad shiftDays", { shiftDays: 1.5 }],
    ["bad minutes", { minutesPerDay: 0 }],
    ["bad note", { progress: { 1: { status: "todo", note: 5 } } }],
  ])("rejects %s", (_label, value) => {
    expect(parseUserState(value)).toBeNull();
  });
});
