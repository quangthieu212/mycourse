import { describe, expect, it } from "vitest";
import {
  getAdjacentDays,
  getDay,
  getDays,
  getDaysOfStep,
  getStep,
  getSteps,
  padStepNo,
  parseRouteNumber,
} from "@/lib/roadmap";

describe("roadmap data access", () => {
  it("looks up steps and days by number", () => {
    expect(getStep(1)?.name).toBe("Toán học và kiến thức nền tảng");
    expect(getStep(0)).toBeUndefined();
    expect(getStep(19)).toBeUndefined();
    expect(getDay(1)?.title).toBe("Vector và ma trận");
    expect(getDay(365)?.stepNo).toBe(18);
    expect(getDay(0)).toBeUndefined();
    expect(getDay(366)).toBeUndefined();
  });

  it("returns days of a step in order", () => {
    const days = getDaysOfStep(13);
    expect(days.map((d) => d.dayNo)).toEqual(Array.from({ length: 10 }, (_, i) => 219 + i));
  });

  it("every step's days add up to 365", () => {
    const total = getSteps().reduce((n, s) => n + getDaysOfStep(s.no).length, 0);
    expect(total).toBe(365);
  });

  it("prev/next links walk through all 365 days exactly once", () => {
    const visited: number[] = [];
    let current: number | undefined = 1;
    while (current !== undefined) {
      visited.push(current);
      current = getAdjacentDays(current).next;
    }
    expect(visited).toEqual(getDays().map((d) => d.dayNo));
    expect(getAdjacentDays(1).prev).toBeUndefined();
    expect(getAdjacentDays(365).next).toBeUndefined();
    expect(getAdjacentDays(365).prev).toBe(364);
  });

  it("parses route params strictly", () => {
    expect(parseRouteNumber("12")).toBe(12);
    expect(parseRouteNumber("1.5")).toBeUndefined();
    expect(parseRouteNumber("abc")).toBeUndefined();
    expect(parseRouteNumber("")).toBeUndefined();
  });

  it("pads step numbers", () => {
    expect(padStepNo(1)).toBe("01");
    expect(padStepNo(18)).toBe("18");
  });
});
