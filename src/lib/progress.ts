import type { ChecklistKey, DayChecklist, DayStatus, Step, Track, UserState } from "@/types";
import { dayNoOnDate } from "./schedule";

export const EMPTY_CHECKLIST: DayChecklist = { learn: false, practice: false, output: false };

export function getStatus(state: UserState, dayNo: number): DayStatus {
  return state.progress[dayNo]?.status ?? "todo";
}

export function getChecklist(state: UserState, dayNo: number): DayChecklist {
  return state.checklist[dayNo] ?? EMPTY_CHECKLIST;
}

export function getNote(state: UserState, dayNo: number): string {
  return state.progress[dayNo]?.note ?? "";
}

/* ---------- Thống kê (§4.3) ---------- */

function ratio(done: number, total: number): number {
  return total > 0 ? done / total : 0;
}

function countRange(state: UserState, from: number, to: number) {
  let done = 0;
  let skipped = 0;
  for (let d = from; d <= to; d++) {
    const status = getStatus(state, d);
    if (status === "done") done++;
    else if (status === "skipped") skipped++;
  }
  return { done, skipped, total: to - from + 1 };
}

/** % hoàn thành = số ngày done / (tổng số ngày − số ngày skipped) */
export function overallStats(state: UserState, totalDays: number) {
  const c = countRange(state, 1, totalDays);
  return { ...c, percent: ratio(c.done, c.total - c.skipped) };
}

export function stepPercent(state: UserState, step: Pick<Step, "dayStart" | "dayEnd">): number {
  const c = countRange(state, step.dayStart, step.dayEnd);
  return ratio(c.done, c.total - c.skipped);
}

/**
 * Ngày học "hiện tại" theo lịch, hoặc `undefined` nếu chưa onboarding.
 * Có thể < 1 (chưa bắt đầu) hoặc > totalDays (đã qua ngày cuối).
 */
export function currentDayNo(state: UserState, today: string): number | undefined {
  return state.startDate ? dayNoOnDate(today, state) : undefined;
}

/** Ngày trễ: calendarDate < hôm nay và status = todo. */
export function overdueDays(state: UserState, today: string, totalDays: number): number[] {
  const current = currentDayNo(state, today);
  if (current === undefined) return [];
  const last = Math.min(current - 1, totalDays);
  const out: number[] = [];
  for (let d = 1; d <= last; d++) if (getStatus(state, d) === "todo") out.push(d);
  return out;
}

/**
 * Streak = số ngày done liên tiếp gần nhất, tính lùi từ hôm nay
 * (hôm nay chưa xong thì vẫn giữ streak của hôm qua).
 */
export function streak(state: UserState, today: string, totalDays: number): number {
  const current = currentDayNo(state, today);
  if (current === undefined) return 0;
  let d = Math.min(current, totalDays);
  if (d >= 1 && getStatus(state, d) !== "done") d--;
  let count = 0;
  while (d >= 1 && getStatus(state, d) === "done") {
    count++;
    d--;
  }
  return count;
}

/* ---------- Cập nhật trạng thái (hàm thuần, trả về state mới) ---------- */

export function setDayStatus(
  state: UserState,
  dayNo: number,
  status: DayStatus,
  now: Date = new Date(),
): UserState {
  const prev = state.progress[dayNo];
  const next = { ...prev, status };
  if (status === "done") next.completedAt = now.toISOString();
  else delete next.completedAt;
  return { ...state, progress: { ...state.progress, [dayNo]: next } };
}

export function toggleChecklist(state: UserState, dayNo: number, key: ChecklistKey): UserState {
  const current = getChecklist(state, dayNo);
  return {
    ...state,
    checklist: { ...state.checklist, [dayNo]: { ...current, [key]: !current[key] } },
  };
}

export function setNote(state: UserState, dayNo: number, note: string): UserState {
  const prev = state.progress[dayNo] ?? { status: "todo" as const };
  const next = { ...prev };
  if (note) next.note = note;
  else delete next.note;
  return { ...state, progress: { ...state.progress, [dayNo]: next } };
}

/** Dồn lịch: đẩy toàn bộ lịch về sau N ngày (§6). */
export function shiftSchedule(state: UserState, days: number): UserState {
  return { ...state, shiftDays: state.shiftDays + days };
}

/** Bước/ngày thuộc track `stepTrack` có khớp lựa chọn `filter` của người dùng không. */
export function matchesTrack(stepTrack: Track, filter: UserState["track"]): boolean {
  return filter === "all" || filter === "both" || stepTrack === "both" || stepTrack === filter;
}

/**
 * Gợi ý ngày nên bỏ qua trước (§6): các ngày trễ có track không khớp lựa chọn
 * của người dùng. Nếu không có ngày nào như vậy thì gợi ý toàn bộ ngày trễ.
 */
export function suggestSkips(
  overdue: number[],
  trackOf: (dayNo: number) => Track,
  filter: UserState["track"],
): number[] {
  const mismatched = overdue.filter((d) => !matchesTrack(trackOf(d), filter));
  return mismatched.length > 0 ? mismatched : [...overdue];
}

/** Đánh dấu bỏ qua nhiều ngày một lúc (chỉ đổi ngày đang todo). */
export function skipDays(state: UserState, days: number[]): UserState {
  const progress = { ...state.progress };
  for (const d of days) {
    const prev = progress[d];
    if (prev && prev.status !== "todo") continue;
    progress[d] = { ...prev, status: "skipped" };
  }
  return { ...state, progress };
}

/** Các ngày của một bước, theo khoảng ngày. */
function stepDayNos(step: Pick<Step, "dayStart" | "dayEnd">): number[] {
  return Array.from({ length: step.dayEnd - step.dayStart + 1 }, (_, i) => step.dayStart + i);
}

/** Đánh dấu bỏ qua cả chủ đề (§5.3): mọi ngày chưa học của bước thành "skipped". */
export function skipStep(state: UserState, step: Pick<Step, "dayStart" | "dayEnd">): UserState {
  return skipDays(state, stepDayNos(step));
}

/** Hoàn tác bỏ qua chủ đề: các ngày "skipped" của bước trở lại "todo", giữ ghi chú. */
export function unskipStep(state: UserState, step: Pick<Step, "dayStart" | "dayEnd">): UserState {
  const progress = { ...state.progress };
  for (const d of stepDayNos(step)) {
    const prev = progress[d];
    if (prev?.status === "skipped") progress[d] = { ...prev, status: "todo" };
  }
  return { ...state, progress };
}

/** Số ngày của bước theo trạng thái. */
export function stepStatusCounts(
  state: UserState,
  step: Pick<Step, "dayStart" | "dayEnd">,
): Record<DayStatus, number> {
  const counts: Record<DayStatus, number> = { todo: 0, done: 0, skipped: 0 };
  for (const d of stepDayNos(step)) counts[getStatus(state, d)]++;
  return counts;
}

/** Đổi thiết lập lịch; tiến độ (progress, checklist) giữ nguyên. */
export function updateSettings(
  state: UserState,
  input: Partial<
    Pick<UserState, "startDate" | "track" | "minutesPerDay" | "shiftDays" | "reminderTime">
  >,
): UserState {
  return { ...state, ...input };
}

export function completeOnboarding(
  state: UserState,
  input: Pick<UserState, "startDate" | "track" | "minutesPerDay">,
): UserState {
  return { ...state, ...input };
}
