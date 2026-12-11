import type { UserState } from "@/types";
import { getStatus } from "./progress";
import { addDays, calendarDate, dayNoOnDate, diffDays } from "./schedule";

/** Trạng thái hiển thị của một ngày học trên lịch / heatmap. */
export type DayKind = "done" | "skipped" | "overdue" | "today" | "upcoming";

export function dayKind(state: UserState, dayNo: number, today: string): DayKind {
  const status = getStatus(state, dayNo);
  if (status !== "todo") return status;
  const delta = diffDays(calendarDate(dayNo, state), today);
  if (delta > 0) return "overdue";
  return delta === 0 ? "today" : "upcoming";
}

/** Thứ trong tuần, 0 = thứ Hai … 6 = Chủ nhật. */
export function weekdayMon0(iso: string): number {
  // 2024-01-01 là thứ Hai
  return ((diffDays("2024-01-01", iso) % 7) + 7) % 7;
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function monthLabel(month: string): string {
  const [y, m] = month.split("-");
  return `Tháng ${Number(m)}/${y}`;
}

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const index = y * 12 + (m - 1) + n;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}

/** Ngày học (1..totalDays) rơi vào ngày lịch `date`, hoặc undefined nếu ngoài lộ trình. */
export function dayNoAt(state: UserState, date: string, totalDays: number): number | undefined {
  if (!state.startDate) return undefined;
  const n = dayNoOnDate(date, state);
  return n >= 1 && n <= totalDays ? n : undefined;
}

/** Thứ Hai của tuần chứa ngày `iso`. */
export function weekStart(iso: string): string {
  return addDays(iso, -weekdayMon0(iso));
}

/** 7 ngày (thứ Hai → Chủ nhật) của tuần chứa `iso`. */
export function weekDates(iso: string): string[] {
  const start = weekStart(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/** Nhãn tuần, ví dụ "07/12 – 13/12/2026". */
export function weekLabel(iso: string): string {
  const [first, , , , , , last] = weekDates(iso);
  const dm = (d: string) => `${d.slice(8)}/${d.slice(5, 7)}`;
  return `Tuần ${dm(first)} – ${dm(last)}/${last.slice(0, 4)}`;
}

/** Các tháng lịch mà lộ trình đi qua, theo thứ tự. */
export function scheduleMonths(state: UserState, totalDays: number): string[] {
  if (!state.startDate) return [];
  const last = monthKey(calendarDate(totalDays, state));
  const out: string[] = [];
  for (let m = monthKey(calendarDate(1, state)); m <= last; m = addMonths(m, 1)) out.push(m);
  return out;
}

/** Lưới tháng (thứ Hai đầu tuần); ô ngoài tháng là null. */
export function monthGrid(month: string): (string | null)[][] {
  const first = `${month}-01`;
  const daysInMonth = diffDays(first, `${addMonths(month, 1)}-01`);
  const cells: (string | null)[] = Array(weekdayMon0(first)).fill(null);
  for (let i = 0; i < daysInMonth; i++) cells.push(addDays(first, i));
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export interface MonthStat {
  month: string;
  total: number;
  done: number;
  skipped: number;
  /** done / (total − skipped) */
  percent: number;
}

/** % hoàn thành theo tháng lịch (theo calendarDate của từng ngày học). */
export function monthStats(state: UserState, totalDays: number): MonthStat[] {
  if (!state.startDate) return [];
  const map = new Map<string, MonthStat>();
  for (let d = 1; d <= totalDays; d++) {
    const month = monthKey(calendarDate(d, state));
    let s = map.get(month);
    if (!s) {
      s = { month, total: 0, done: 0, skipped: 0, percent: 0 };
      map.set(month, s);
    }
    s.total++;
    const status = getStatus(state, d);
    if (status === "done") s.done++;
    else if (status === "skipped") s.skipped++;
  }
  const out = [...map.values()];
  for (const s of out) s.percent = s.total > s.skipped ? s.done / (s.total - s.skipped) : 0;
  return out;
}

/** Chuỗi ngày done liên tiếp dài nhất (ngày skipped làm đứt chuỗi). */
export function longestStreak(state: UserState, totalDays: number): number {
  let best = 0;
  let run = 0;
  for (let d = 1; d <= totalDays; d++) {
    run = getStatus(state, d) === "done" ? run + 1 : 0;
    if (run > best) best = run;
  }
  return best;
}

export interface HeatCell {
  date: string;
  dayNo?: number;
  kind?: DayKind;
}

/**
 * Heatmap kiểu GitHub: mỗi cột là một tuần (thứ Hai → Chủ nhật),
 * trải từ tuần chứa ngày học 1 tới tuần chứa ngày học cuối.
 */
export function heatmapWeeks(state: UserState, totalDays: number, today: string): HeatCell[][] {
  if (!state.startDate) return [];
  const startDay = calendarDate(1, state);
  const start = addDays(startDay, -weekdayMon0(startDay));
  const end = calendarDate(totalDays, state);
  const weeks: HeatCell[][] = [];
  for (let w = start; diffDays(w, end) >= 0; w = addDays(w, 7)) {
    const week: HeatCell[] = [];
    for (let i = 0; i < 7; i++) {
      const date = addDays(w, i);
      const dayNo = dayNoAt(state, date, totalDays);
      week.push(dayNo ? { date, dayNo, kind: dayKind(state, dayNo, today) } : { date });
    }
    weeks.push(week);
  }
  return weeks;
}
