import { describe, expect, it } from "vitest";
import { backupFileName, parseBackup, serializeState } from "@/lib/backup";
import {
  getStatus,
  matchesTrack,
  setDayStatus,
  setNote,
  skipDays,
  skipStep,
  stepStatusCounts,
  unskipStep,
  suggestSkips,
  updateSettings,
} from "@/lib/progress";
import { calendarDate } from "@/lib/schedule";
import { createDefaultState } from "@/lib/storage";
import type { Track, UserState } from "@/types";

describe("matchesTrack", () => {
  it("'all' và bước 'both' luôn khớp", () => {
    expect(matchesTrack("research", "all")).toBe(true);
    expect(matchesTrack("both", "builder")).toBe(true);
  });
  it("khác track thì không khớp", () => {
    expect(matchesTrack("research", "builder")).toBe(false);
    expect(matchesTrack("builder", "builder")).toBe(true);
  });
});

describe("suggestSkips", () => {
  const tracks: Record<number, Track> = { 1: "both", 2: "research", 3: "builder", 4: "research" };
  const trackOf = (d: number) => tracks[d];

  it("gợi ý trước các ngày khác track người dùng chọn", () => {
    expect(suggestSkips([1, 2, 3, 4], trackOf, "builder")).toEqual([2, 4]);
    expect(suggestSkips([1, 2, 3, 4], trackOf, "research")).toEqual([3]);
  });
  it("không có ngày khác track thì gợi ý tất cả ngày trễ", () => {
    expect(suggestSkips([1, 2, 3], trackOf, "all")).toEqual([1, 2, 3]);
    expect(suggestSkips([1], trackOf, "builder")).toEqual([1]);
  });
});

describe("skipDays", () => {
  it("chỉ chuyển ngày todo sang skipped, giữ ghi chú", () => {
    let s = setDayStatus(createDefaultState(), 2, "done");
    s = setNote(s, 3, "ghi chú");
    s = skipDays(s, [1, 2, 3]);
    expect(getStatus(s, 1)).toBe("skipped");
    expect(getStatus(s, 2)).toBe("done");
    expect(s.progress[3]).toEqual({ status: "skipped", note: "ghi chú" });
  });
});

describe("updateSettings", () => {
  it("đổi startDate làm đổi ngày lịch nhưng giữ tiến độ", () => {
    let s = { ...createDefaultState(), startDate: "2027-01-01" };
    s = setDayStatus(s, 5, "done");
    const next = updateSettings(s, { startDate: "2027-02-01" });
    expect(calendarDate(5, next)).toBe("2027-02-05");
    expect(next.progress).toEqual(s.progress);
    expect(next.checklist).toBe(s.checklist);
  });
});

describe("backup", () => {
  it("xuất rồi nhập lại cho cùng dữ liệu", () => {
    let s: UserState = { ...createDefaultState(), startDate: "2027-01-01", track: "builder" };
    s = setNote(setDayStatus(s, 1, "done"), 1, "**ok**");
    expect(parseBackup(serializeState(s))).toEqual(s);
  });
  it("từ chối JSON hỏng hoặc sai cấu trúc", () => {
    expect(parseBackup("{not json")).toBeNull();
    expect(parseBackup('{"startDate": 5}')).toBeNull();
    expect(parseBackup("[]")).toBeNull();
  });
  it("đặt tên file theo ngày", () => {
    expect(backupFileName("2027-01-15")).toBe("ai-roadmap-2027-01-15.json");
  });
});

describe("skipStep / unskipStep", () => {
  const step = { dayStart: 10, dayEnd: 14 };

  it("bỏ qua mọi ngày chưa học của bước, giữ ngày đã xong", () => {
    let s = setDayStatus(createDefaultState(), 11, "done");
    s = skipStep(s, step);
    expect([10, 11, 12, 13, 14].map((d) => getStatus(s, d))).toEqual([
      "skipped",
      "done",
      "skipped",
      "skipped",
      "skipped",
    ]);
    expect(getStatus(s, 9)).toBe("todo");
    expect(getStatus(s, 15)).toBe("todo");
    expect(stepStatusCounts(s, step)).toEqual({ todo: 0, done: 1, skipped: 4 });
  });

  it("hoàn tác đưa ngày bỏ qua về todo, giữ ghi chú và ngày đã xong", () => {
    let s = setNote(createDefaultState(), 12, "ghi chú");
    s = setDayStatus(s, 11, "done");
    s = unskipStep(skipStep(s, step), step);
    expect(stepStatusCounts(s, step)).toEqual({ todo: 4, done: 1, skipped: 0 });
    expect(s.progress[12].note).toBe("ghi chú");
  });
});
