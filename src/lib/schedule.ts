import type { UserState } from "@/types";

const MS_PER_DAY = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Chuyển "YYYY-MM-DD" thành số ngày tuyệt đối (UTC) để tính toán không bị lệch múi giờ. */
function toDayIndex(iso: string): number {
  const m = ISO_DATE.exec(iso);
  if (!m) throw new Error(`Ngày không hợp lệ: ${iso}`);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / MS_PER_DAY;
}

function fromDayIndex(index: number): string {
  return new Date(index * MS_PER_DAY).toISOString().slice(0, 10);
}

export function isISODate(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DATE.test(value)) return false;
  return fromDayIndex(toDayIndex(value)) === value;
}

export function addDays(iso: string, n: number): string {
  return fromDayIndex(toDayIndex(iso) + n);
}

/** Số ngày từ `from` tới `to` (âm nếu `to` trước `from`). */
export function diffDays(from: string, to: string): number {
  return toDayIndex(to) - toDayIndex(from);
}

/** Ngày hôm nay theo giờ địa phương, dạng YYYY-MM-DD. */
export function localISODate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

type ScheduleState = Pick<UserState, "startDate" | "shiftDays">;

/** §4.2: calendarDate(dayNo) = startDate + (dayNo - 1) + shiftDays */
export function calendarDate(dayNo: number, state: ScheduleState): string {
  return addDays(state.startDate, dayNo - 1 + state.shiftDays);
}

/**
 * Số thứ tự ngày học ứng với một ngày lịch (chưa giới hạn trong 1..365):
 * < 1 nghĩa là chưa tới ngày bắt đầu, > tổng số ngày nghĩa là đã qua ngày cuối.
 */
export function dayNoOnDate(date: string, state: ScheduleState): number {
  return diffDays(state.startDate, date) - state.shiftDays + 1;
}

export function formatDateVi(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
