import type { DayChecklist, DayProgress, DayStatus, UserState } from "@/types";
import { isISODate } from "./schedule";

export const STORAGE_KEY = "ai-roadmap:user-state:v1";
export const DEFAULT_START_DATE = "2027-01-01";
export const DEFAULT_MINUTES_PER_DAY = 150;

const TRACKS = ["all", "research", "builder", "both"] as const;
const STATUSES: readonly DayStatus[] = ["todo", "done", "skipped"];

export function createDefaultState(): UserState {
  return {
    startDate: "",
    track: "all",
    minutesPerDay: DEFAULT_MINUTES_PER_DAY,
    progress: {},
    checklist: {},
    shiftDays: 0,
    hiddenSteps: [],
    reminderTime: "",
  };
}

/** "HH:MM" 24 giờ. */
export function isReminderTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDayKey(key: string): boolean {
  return /^[1-9]\d*$/.test(key);
}

function parseProgress(value: unknown): Record<number, DayProgress> | null {
  if (!isRecord(value)) return null;
  const out: Record<number, DayProgress> = {};
  for (const [key, raw] of Object.entries(value)) {
    if (!isDayKey(key) || !isRecord(raw)) return null;
    if (!STATUSES.includes(raw.status as DayStatus)) return null;
    const entry: DayProgress = { status: raw.status as DayStatus };
    if (raw.completedAt !== undefined) {
      if (typeof raw.completedAt !== "string") return null;
      entry.completedAt = raw.completedAt;
    }
    if (raw.note !== undefined) {
      if (typeof raw.note !== "string") return null;
      entry.note = raw.note;
    }
    out[Number(key)] = entry;
  }
  return out;
}

function parseChecklist(value: unknown): Record<number, DayChecklist> | null {
  if (!isRecord(value)) return null;
  const out: Record<number, DayChecklist> = {};
  for (const [key, raw] of Object.entries(value)) {
    if (!isDayKey(key) || !isRecord(raw)) return null;
    const { learn, practice, output } = raw;
    if (typeof learn !== "boolean" || typeof practice !== "boolean" || typeof output !== "boolean")
      return null;
    out[Number(key)] = { learn, practice, output };
  }
  return out;
}

/**
 * Kiểm tra và chuẩn hoá dữ liệu người dùng (từ localStorage hoặc file import).
 * Trả về `null` nếu sai định dạng — khi đó không được ghi đè dữ liệu hiện tại.
 */
export function parseUserState(value: unknown): UserState | null {
  if (!isRecord(value)) return null;
  const defaults = createDefaultState();

  const startDate = value.startDate ?? defaults.startDate;
  if (typeof startDate !== "string" || (startDate !== "" && !isISODate(startDate))) return null;

  const track = value.track ?? defaults.track;
  if (!TRACKS.includes(track as (typeof TRACKS)[number])) return null;

  const minutesPerDay = value.minutesPerDay ?? defaults.minutesPerDay;
  if (typeof minutesPerDay !== "number" || !Number.isInteger(minutesPerDay) || minutesPerDay <= 0)
    return null;

  const shiftDays = value.shiftDays ?? defaults.shiftDays;
  if (typeof shiftDays !== "number" || !Number.isInteger(shiftDays)) return null;

  const hiddenSteps = value.hiddenSteps ?? defaults.hiddenSteps;
  if (!Array.isArray(hiddenSteps) || !hiddenSteps.every((n) => Number.isInteger(n))) return null;

  const reminderTime = value.reminderTime ?? defaults.reminderTime;
  if (reminderTime !== "" && !isReminderTime(reminderTime)) return null;

  const progress = parseProgress(value.progress ?? {});
  const checklist = parseChecklist(value.checklist ?? {});
  if (!progress || !checklist) return null;

  return {
    startDate,
    track: track as UserState["track"],
    minutesPerDay,
    progress,
    checklist,
    shiftDays,
    hiddenSteps: hiddenSteps as number[],
    reminderTime: reminderTime as string,
  };
}

type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

/** Đọc trạng thái đã lưu; dữ liệu hỏng hoặc storage bị chặn → trạng thái mặc định. */
export function loadUserState(storage: KeyValueStorage | undefined): UserState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return parseUserState(JSON.parse(raw)) ?? createDefaultState();
  } catch {
    return createDefaultState();
  }
}

/** Ghi trạng thái; trả về `false` nếu trình duyệt không cho ghi (private mode, hết dung lượng…). */
export function saveUserState(storage: KeyValueStorage | undefined, state: UserState): boolean {
  try {
    if (!storage) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
