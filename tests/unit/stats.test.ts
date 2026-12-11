import { describe, expect, it } from "vitest";
import { setDayStatus, streak } from "@/lib/progress";
import {
  addMonths,
  dayKind,
  dayNoAt,
  heatmapWeeks,
  longestStreak,
  monthGrid,
  monthLabel,
  monthStats,
  scheduleMonths,
  weekDates,
  weekdayMon0,
  weekLabel,
  weekStart,
} from "@/lib/stats";
import { createDefaultState } from "@/lib/storage";
import type { DayStatus, UserState } from "@/types";

const TOTAL = 365;

function state(entries: Record<number, DayStatus> = {}, base?: Partial<UserState>): UserState {
  let s: UserState = { ...createDefaultState(), startDate: "2027-01-01", ...base };
  for (const [d, st] of Object.entries(entries)) s = setDayStatus(s, Number(d), st);
  return s;
}

describe("date helpers", () => {
  it("weekdayMon0: thứ Hai = 0", () => {
    expect(weekdayMon0("2027-01-04")).toBe(0);
    expect(weekdayMon0("2027-01-01")).toBe(4); // thứ Sáu
    expect(weekdayMon0("2027-01-03")).toBe(6); // Chủ nhật
    expect(weekdayMon0("2023-12-31")).toBe(6); // trước mốc 2024-01-01
  });

  it("addMonths qua ranh giới năm", () => {
    expect(addMonths("2027-12", 1)).toBe("2028-01");
    expect(addMonths("2027-01", -1)).toBe("2026-12");
    expect(monthLabel("2027-03")).toBe("Tháng 3/2027");
  });

  it("monthGrid xếp đúng thứ, đủ ngày", () => {
    const jan = monthGrid("2027-01");
    expect(jan).toHaveLength(5);
    expect(jan[0]).toEqual([null, null, null, null, "2027-01-01", "2027-01-02", "2027-01-03"]);
    expect(jan.flat().filter(Boolean)).toHaveLength(31);

    const feb = monthGrid("2027-02"); // 01/02/2027 là thứ Hai, 28 ngày
    expect(feb).toHaveLength(4);
    expect(feb[0][0]).toBe("2027-02-01");
    expect(feb[3][6]).toBe("2027-02-28");
    expect(monthGrid("2028-02").flat().filter(Boolean)).toHaveLength(29);
  });
});

describe("dayNoAt / dayKind", () => {
  it("ánh xạ ngày lịch sang ngày học, có shiftDays", () => {
    const s = state({}, { shiftDays: 2 });
    expect(dayNoAt(s, "2027-01-02", TOTAL)).toBeUndefined();
    expect(dayNoAt(s, "2027-01-03", TOTAL)).toBe(1);
    expect(dayNoAt(s, "2028-01-02", TOTAL)).toBe(365);
    expect(dayNoAt(s, "2028-01-03", TOTAL)).toBeUndefined();
    expect(dayNoAt(createDefaultState(), "2027-01-03", TOTAL)).toBeUndefined();
  });

  it("phân loại done/skipped/overdue/today/upcoming", () => {
    const s = state({ 2: "done", 3: "skipped" });
    const today = "2027-01-05"; // ngày học 5
    expect(dayKind(s, 1, today)).toBe("overdue");
    expect(dayKind(s, 2, today)).toBe("done");
    expect(dayKind(s, 3, today)).toBe("skipped");
    expect(dayKind(s, 5, today)).toBe("today");
    expect(dayKind(s, 6, today)).toBe("upcoming");
  });
});

describe("monthStats", () => {
  it("chia 365 ngày theo tháng lịch và tính %", () => {
    const s = state({ 31: "done", 32: "done", 33: "skipped" });
    const stats = monthStats(s, TOTAL);
    expect(stats.map((m) => m.month)).toEqual(scheduleMonths(s, TOTAL));
    expect(stats).toHaveLength(12);
    expect(stats.reduce((n, m) => n + m.total, 0)).toBe(365);
    expect(stats[0]).toEqual({ month: "2027-01", total: 31, done: 1, skipped: 0, percent: 1 / 31 });
    expect(stats[1]).toEqual({ month: "2027-02", total: 28, done: 1, skipped: 1, percent: 1 / 27 });
    expect(stats[11]).toMatchObject({ month: "2027-12", total: 31, done: 0, percent: 0 });
  });

  it("dời lịch làm lộ trình trải sang tháng thứ 13", () => {
    const stats = monthStats(state({}, { shiftDays: 5 }), TOTAL);
    expect(stats).toHaveLength(13);
    expect(stats[0]).toMatchObject({ month: "2027-01", total: 26 });
    expect(stats[12]).toMatchObject({ month: "2028-01", total: 5 });
  });

  it("chưa onboarding thì rỗng", () => {
    expect(monthStats(createDefaultState(), TOTAL)).toEqual([]);
    expect(scheduleMonths(createDefaultState(), TOTAL)).toEqual([]);
    expect(heatmapWeeks(createDefaultState(), TOTAL, "2027-01-01")).toEqual([]);
  });
});

describe("streak", () => {
  it("longestStreak: ngày skipped làm đứt chuỗi", () => {
    const s = state({ 1: "done", 2: "done", 3: "done", 4: "skipped", 5: "done", 6: "done" });
    expect(longestStreak(s, TOTAL)).toBe(3);
    expect(longestStreak(state(), TOTAL)).toBe(0);
  });

  it("streak hiện tại tính đúng qua ranh giới tháng", () => {
    const s = state({ 30: "done", 31: "done", 32: "done" });
    expect(streak(s, "2027-02-01", TOTAL)).toBe(3); // ngày 32 = 01/02
    expect(streak(s, "2027-02-02", TOTAL)).toBe(3); // hôm nay chưa xong vẫn giữ chuỗi
    expect(streak(s, "2027-02-03", TOTAL)).toBe(0);
    expect(longestStreak(s, TOTAL)).toBe(3);
  });
});

describe("heatmapWeeks", () => {
  it("cột tuần thứ Hai → Chủ nhật, đủ 365 ô ngày học", () => {
    const weeks = heatmapWeeks(state({ 1: "done" }), TOTAL, "2027-01-03");
    expect(weeks).toHaveLength(53);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0][0].date).toBe("2026-12-28");
    expect(weeks[0][3].dayNo).toBeUndefined();
    expect(weeks[0][4]).toEqual({ date: "2027-01-01", dayNo: 1, kind: "done" });
    expect(weeks[0][5].kind).toBe("overdue");
    expect(weeks[0][6].kind).toBe("today");
    expect(weeks.flat().filter((c) => c.dayNo)).toHaveLength(365);
    expect(weeks.at(-1)![4]).toMatchObject({ date: "2027-12-31", dayNo: 365, kind: "upcoming" });
  });
});

describe("week helpers", () => {
  it("weekStart trả về thứ Hai, kể cả qua ranh giới tháng/năm", () => {
    expect(weekStart("2026-12-11")).toBe("2026-12-07");
    expect(weekStart("2026-12-07")).toBe("2026-12-07");
    expect(weekStart("2026-12-13")).toBe("2026-12-07");
    expect(weekStart("2027-01-01")).toBe("2026-12-28");
  });
  it("weekDates có 7 ngày liên tiếp từ thứ Hai", () => {
    expect(weekDates("2027-01-01")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });
  it("weekLabel", () => {
    expect(weekLabel("2027-01-01")).toBe("Tuần 28/12 – 03/01/2027");
  });
});
