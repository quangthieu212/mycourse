import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getDays } from "@/lib/roadmap";
import { LESSONS_DIR, getLesson, lessonFileName } from "@/lib/lessons";

const REQUIRED_SECTIONS = [
  "## Mục tiêu",
  "## Lý thuyết",
  "## Thực hành",
  "## Tự kiểm tra",
  "## Lời giải gợi ý",
  "## Tài liệu tham khảo",
  "## Chuẩn bị cho ngày mai",
];

const files = fs.existsSync(LESSONS_DIR)
  ? fs.readdirSync(LESSONS_DIR).filter((f) => f.endsWith(".md"))
  : [];
const dayNos = new Set(getDays().map((d) => d.dayNo));

describe("lesson content", () => {
  it("file names map to existing days", () => {
    for (const f of files) {
      expect(f, f).toMatch(/^\d{3}\.md$/);
      expect(dayNos.has(Number(f.slice(0, 3))), f).toBe(true);
    }
  });

  it("returns undefined for a day without a lesson file", () => {
    expect(getLesson(99999)).toBeUndefined();
    expect(lessonFileName(7)).toBe("007.md");
  });

  it.each(files)("%s has the required structure", (f) => {
    const text = fs.readFileSync(path.join(LESSONS_DIR, f), "utf8");
    const lines = text.split(/\r?\n/);

    // Thứ tự các mục bắt buộc
    let last = -1;
    for (const h of REQUIRED_SECTIONS) {
      const idx = lines.findIndex((l) => l.startsWith(h));
      expect(idx, `${f}: thiếu "${h}"`).toBeGreaterThan(last);
      last = idx;
    }

    // Bỏ qua nội dung trong khối code khi kiểm tra H1 / HTML thô
    let inFence = false;
    for (const l of lines) {
      if (/^\s*(```|~~~)/.test(l)) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
      expect(/^# /.test(l), `${f}: không dùng H1: ${l}`).toBe(false);
      expect(/^\s*<\/?(details|summary|br|img|div|p)\b/i.test(l), `${f}: HTML thô: ${l}`).toBe(
        false,
      );
    }
    expect(inFence, `${f}: khối code chưa đóng`).toBe(false);
  });
});
