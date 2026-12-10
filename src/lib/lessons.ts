import fs from "node:fs";
import path from "node:path";

/** Thư mục chứa bài giảng: content/days/001.md … 365.md */
export const LESSONS_DIR = path.join(process.cwd(), "content", "days");

export function lessonFileName(dayNo: number): string {
  return `${String(dayNo).padStart(3, "0")}.md`;
}

/**
 * Đọc bài giảng chi tiết của một ngày (chỉ chạy lúc build/SSG).
 * Trả về undefined nếu ngày đó chưa có bài — trang sẽ chỉ hiện tóm tắt.
 */
export function getLesson(dayNo: number): string | undefined {
  const file = path.join(LESSONS_DIR, lessonFileName(dayNo));
  if (!fs.existsSync(file)) return undefined;
  const text = fs.readFileSync(file, "utf8").trim();
  return text.length > 0 ? text : undefined;
}
