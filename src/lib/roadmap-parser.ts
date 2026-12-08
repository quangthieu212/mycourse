import type { Day, Roadmap, Step, Track } from "@/types";

export const TOTAL_DAYS = 365;
export const TOTAL_STEPS = 18;
export const DEFAULT_MINUTES = 150;

const STEP_HEADING = /^##\s+Bước\s+(\d+)\s+[—–-]\s+(.+?)\s*$/;
const STEP_META_RANGE = /\*\*Ngày\s+(\d+)\s*[–-]\s*(\d+)\*\*/;
const STEP_META_TRACK = /\*\*Track:\*\*\s*([^·]+)/;
const STEP_TOPICS = /^\*\*Chủ đề từ lộ trình:\*\*\s*(.+)$/;
const TABLE_SEPARATOR = /^\|\s*:?-{3,}/;
const PROJECT_PREFIX = /^\[([^\]]+)\]\s*(.+)$/;

const TRACK_LABELS: Array<[string, Track]> = [
  ["Nghiên cứu", "research"],
  ["Xây ứng dụng", "builder"],
  ["Cả hai", "both"],
];

export class RoadmapParseError extends Error {
  constructor(message: string, line?: number) {
    super(line === undefined ? message : `Dòng ${line}: ${message}`);
    this.name = "RoadmapParseError";
  }
}

export function parseTrack(label: string): Track {
  for (const [text, track] of TRACK_LABELS) {
    if (label.includes(text)) return track;
  }
  throw new RoadmapParseError(`Track không hợp lệ: "${label.trim()}"`);
}

function splitRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((c) => c.trim());
}

/**
 * Phân tích phần "Kế hoạch học theo ngày" của ROADMAP_SPEC.md thành steps + days.
 * Quy tắc (mục 8 của spec):
 *  - Mỗi bước bắt đầu bằng `## Bước NN — Tên`.
 *  - Ngay dưới có dòng `Ngày a–b`, `Track`, và dòng chủ đề.
 *  - Bảng 4 cột: Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra.
 *  - Bỏ qua dòng không bắt đầu bằng `|` và dòng phân cách `|---|`.
 *  - Mọi heading `## ` khác kết thúc bước hiện tại.
 */
export function parseRoadmapMarkdown(markdown: string): Roadmap {
  const lines = markdown.split(/\r?\n/);
  const steps: Step[] = [];
  const days: Day[] = [];
  let current: Step | null = null;

  lines.forEach((raw, idx) => {
    const lineNo = idx + 1;
    const line = raw.trim();

    const heading = STEP_HEADING.exec(line);
    if (heading) {
      current = {
        no: Number(heading[1]),
        name: heading[2],
        track: "both",
        topics: [],
        dayStart: 0,
        dayEnd: 0,
        notes: [],
      };
      steps.push(current);
      return;
    }
    if (line.startsWith("## ")) {
      current = null;
      return;
    }
    if (!current) return;
    const step: Step = current;

    const range = STEP_META_RANGE.exec(line);
    if (range) {
      step.dayStart = Number(range[1]);
      step.dayEnd = Number(range[2]);
      const track = STEP_META_TRACK.exec(line);
      if (!track) throw new RoadmapParseError(`Bước ${step.no} thiếu Track`, lineNo);
      step.track = parseTrack(track[1]);
      return;
    }

    const topics = STEP_TOPICS.exec(line);
    if (topics) {
      step.topics = topics[1]
        .split(";")
        .map((t) => t.trim())
        .filter(Boolean);
      return;
    }

    if (line.startsWith(">")) {
      const note = line.replace(/^>\s*/, "");
      if (note) step.notes.push(note);
      return;
    }

    if (!line.startsWith("|") || TABLE_SEPARATOR.test(line)) return;

    const cells = splitRow(line);
    if (cells[0] === "Ngày") return; // header row
    if (cells.length !== 4) {
      throw new RoadmapParseError(`Bảng phải có 4 cột, nhận ${cells.length}`, lineNo);
    }
    const [dayCell, titleCell, learn, practice] = cells;
    const dayNo = Number(dayCell);
    if (!Number.isInteger(dayNo)) {
      throw new RoadmapParseError(`Số ngày không hợp lệ: "${dayCell}"`, lineNo);
    }

    const day: Day = {
      dayNo,
      stepNo: step.no,
      title: titleCell,
      learn,
      practice,
      estimatedMinutes: DEFAULT_MINUTES,
    };
    const project = PROJECT_PREFIX.exec(titleCell);
    if (project) {
      day.project = project[1].trim();
      day.title = project[2].trim();
    }
    days.push(day);
  });

  return { version: 1, steps, days };
}

/** Kiểm tra toàn vẹn dữ liệu. Trả về danh sách lỗi (rỗng = hợp lệ). */
export function validateRoadmap(roadmap: Roadmap): string[] {
  const errors: string[] = [];
  const { steps, days } = roadmap;

  if (steps.length !== TOTAL_STEPS) {
    errors.push(`Cần ${TOTAL_STEPS} bước, có ${steps.length}`);
  }
  if (days.length !== TOTAL_DAYS) {
    errors.push(`Cần ${TOTAL_DAYS} ngày, có ${days.length}`);
  }

  steps.forEach((s, i) => {
    if (s.no !== i + 1) errors.push(`Bước thứ ${i + 1} có số ${s.no}`);
    if (!s.name) errors.push(`Bước ${s.no} thiếu tên`);
    if (s.topics.length === 0) errors.push(`Bước ${s.no} thiếu chủ đề`);
    if (s.dayStart < 1 || s.dayEnd < s.dayStart) {
      errors.push(`Bước ${s.no} có khoảng ngày không hợp lệ ${s.dayStart}–${s.dayEnd}`);
    }
    const expectedStart = i === 0 ? 1 : steps[i - 1].dayEnd + 1;
    if (s.dayStart !== expectedStart) {
      errors.push(`Bước ${s.no} bắt đầu ở ngày ${s.dayStart}, cần ${expectedStart}`);
    }
    const stepDays = days.filter((d) => d.stepNo === s.no);
    const expectedCount = s.dayEnd - s.dayStart + 1;
    if (stepDays.length !== expectedCount) {
      errors.push(`Bước ${s.no} cần ${expectedCount} ngày, có ${stepDays.length}`);
    }
  });
  const last = steps[steps.length - 1];
  if (last && last.dayEnd !== TOTAL_DAYS) {
    errors.push(`Bước cuối kết thúc ở ngày ${last.dayEnd}, cần ${TOTAL_DAYS}`);
  }

  const stepByNo = new Map(steps.map((s) => [s.no, s]));
  days.forEach((d, i) => {
    if (d.dayNo !== i + 1) errors.push(`Ngày thứ ${i + 1} có số ${d.dayNo}`);
    const s = stepByNo.get(d.stepNo);
    if (!s) {
      errors.push(`Ngày ${d.dayNo} thuộc bước không tồn tại ${d.stepNo}`);
    } else if (d.dayNo < s.dayStart || d.dayNo > s.dayEnd) {
      errors.push(`Ngày ${d.dayNo} nằm ngoài khoảng của bước ${s.no}`);
    }
    if (!d.title || !d.learn || !d.practice) {
      errors.push(`Ngày ${d.dayNo} thiếu nội dung`);
    }
  });

  return errors;
}
