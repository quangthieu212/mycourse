import type { UserState } from "@/types";
import { parseUserState } from "./storage";

/** Chuỗi JSON để tải về máy (định dạng giống dữ liệu trong localStorage). */
export function serializeState(state: UserState): string {
  return JSON.stringify(state, null, 2);
}

/** Tên file sao lưu, ví dụ `ai-roadmap-2027-01-15.json`. */
export function backupFileName(today: string): string {
  return `ai-roadmap-${today}.json`;
}

/** Đọc file sao lưu; trả về `null` nếu không phải JSON hợp lệ hoặc sai cấu trúc. */
export function parseBackup(text: string): UserState | null {
  try {
    return parseUserState(JSON.parse(text));
  } catch {
    return null;
  }
}
