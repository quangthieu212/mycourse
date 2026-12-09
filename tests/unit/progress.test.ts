import { describe, expect, it } from "vitest";
import {
  completeOnboarding,
  getChecklist,
  getNote,
  getStatus,
  overallStats,
  overdueDays,
  setDayStatus,
  setNote,
  shiftSchedule,
  stepPercent,
  streak,
  toggleChecklist,
} from "@/lib/progress";
import { createDefaultState } from "@/lib/storage";
import type { DayStatus, UserState } from "@/types";

const TOTAL = 365;

function withStatuses(entries: Record<number, DayStatus>, base?: Partial<UserState>): UserState {
  let s: UserState = { ...createDefaultState(), ...base };
  for (const [d, st] of Object.entries(entries)) s = setDayStatus(s, Number(d), st);
  return s;
}

describe("progress stats", () => {
  it("% = done / (365 − skipped)", () => {
    const s = withStatuses({ 1: "done", 2: "done", 3: "skipped", 4: "skipped", 5: "skipped" });
    const o = overallStats(s, TOTAL);
    expect(o).toMatchObject({ done: 2, skipped: 3, total: 365 });
    expect(o.percent).toBeCloseTo(2 / 362);
    expect(overallStats(createDefaultState(), TOTAL).percent).toBe(0);
  });

  it("step % excludes skipped days of that step", () => {
    const s = withStatuses({ 1: "done", 2: "skipped", 11: "done" });
    expect(stepPercent(s, { dayStart: 1, dayEnd: 4 })).toBeCloseTo(1 / 3);
    expect(stepPercent(withStatuses({ 1: "skipped" }), { dayStart: 1, dayEnd: 1 })).toBe(0);
  });

  it("overdue = past calendar days still todo; none before onboarding", () => {
    const base = { startDate: "2027-01-01" };
    const s = withStatuses({ 1: "done", 3: "skipped" }, base);
    expect(overdueDays(s, "2027-01-05", TOTAL)).toEqual([2, 4]);
    expect(overdueDays(s, "2026-12-01", TOTAL)).toEqual([]);
    expect(overdueDays(createDefaultState(), "2027-05-01", TOTAL)).toEqual([]);
    expect(overdueDays(shiftSchedule(s, 2), "2027-01-05", TOTAL)).toEqual([2]);
    expect(overdueDays(withStatuses({}, base), "2030-01-01", TOTAL)).toHaveLength(365);
  });

  it("streak counts the latest consecutive done days up to today", () => {
    const base = { startDate: "2027-01-01" };
    const s = withStatuses({ 1: "done", 3: "done", 4: "done" }, base);
    expect(streak(s, "2027-01-05", TOTAL)).toBe(2); // day 5 chưa xong → giữ streak 3–4
    expect(streak(setDayStatus(s, 5, "done"), "2027-01-05", TOTAL)).toBe(3);
    expect(streak(s, "2027-01-07", TOTAL)).toBe(0);
    expect(streak(createDefaultState(), "2027-01-07", TOTAL)).toBe(0);
  });
});

describe("state updates", () => {
  it("setDayStatus records completedAt only when done, keeps note", () => {
    const now = new Date("2027-01-02T03:04:05.000Z");
    let s = setNote(createDefaultState(), 7, "ghi chú");
    s = setDayStatus(s, 7, "done", now);
    expect(s.progress[7]).toEqual({
      status: "done",
      completedAt: now.toISOString(),
      note: "ghi chú",
    });
    s = setDayStatus(s, 7, "todo");
    expect(s.progress[7]).toEqual({ status: "todo", note: "ghi chú" });
  });

  it("does not mutate the previous state", () => {
    const before = createDefaultState();
    const after = toggleChecklist(setDayStatus(before, 1, "done"), 1, "learn");
    expect(before.progress).toEqual({});
    expect(before.checklist).toEqual({});
    expect(getStatus(after, 1)).toBe("done");
  });

  it("toggles checklist items independently", () => {
    let s = toggleChecklist(createDefaultState(), 2, "practice");
    expect(getChecklist(s, 2)).toEqual({ learn: false, practice: true, output: false });
    s = toggleChecklist(s, 2, "practice");
    expect(getChecklist(s, 2).practice).toBe(false);
    expect(getChecklist(s, 99)).toEqual({ learn: false, practice: false, output: false });
  });

  it("clearing a note removes it", () => {
    const s = setNote(setNote(createDefaultState(), 3, "**a**"), 3, "");
    expect(getNote(s, 3)).toBe("");
    expect(s.progress[3]).toEqual({ status: "todo" });
  });

  it("onboarding sets start date, track and minutes", () => {
    const s = completeOnboarding(createDefaultState(), {
      startDate: "2027-01-01",
      track: "builder",
      minutesPerDay: 120,
    });
    expect(s).toMatchObject({ startDate: "2027-01-01", track: "builder", minutesPerDay: 120 });
  });
});
