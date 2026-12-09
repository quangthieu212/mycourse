import { describe, expect, it } from "vitest";
import {
  addDays,
  calendarDate,
  dayNoOnDate,
  diffDays,
  formatDateVi,
  isISODate,
  localISODate,
} from "@/lib/schedule";

describe("schedule", () => {
  it("validates ISO dates", () => {
    expect(isISODate("2027-01-01")).toBe(true);
    expect(isISODate("2027-02-30")).toBe(false);
    expect(isISODate("2027-1-1")).toBe(false);
    expect(isISODate(20270101)).toBe(false);
  });

  it("adds and diffs days across month/year/leap boundaries", () => {
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(diffDays("2027-01-01", "2027-12-31")).toBe(364);
    expect(diffDays("2027-01-10", "2027-01-01")).toBe(-9);
  });

  it("computes calendarDate = startDate + (dayNo - 1) + shiftDays", () => {
    const s = { startDate: "2027-01-01", shiftDays: 0 };
    expect(calendarDate(1, s)).toBe("2027-01-01");
    expect(calendarDate(365, s)).toBe("2027-12-31");
    expect(calendarDate(1, { ...s, shiftDays: 3 })).toBe("2027-01-04");
  });

  it("maps a calendar date back to dayNo (inverse of calendarDate)", () => {
    const s = { startDate: "2027-01-01", shiftDays: 2 };
    for (const n of [1, 50, 365]) expect(dayNoOnDate(calendarDate(n, s), s)).toBe(n);
    expect(dayNoOnDate("2026-12-31", { startDate: "2027-01-01", shiftDays: 0 })).toBe(0);
  });

  it("formats local date and Vietnamese display", () => {
    expect(localISODate(new Date(2027, 0, 5, 23, 59))).toBe("2027-01-05");
    expect(formatDateVi("2027-01-05")).toBe("05/01/2027");
  });
});
