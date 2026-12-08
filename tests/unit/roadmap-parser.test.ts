import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  parseRoadmapMarkdown,
  parseTrack,
  RoadmapParseError,
  validateRoadmap,
} from "@/lib/roadmap-parser";
import type { Roadmap } from "@/types";

const SPEC = readFileSync("docs/ROADMAP_SPEC.md", "utf8");

const SAMPLE = `
# Tài liệu

| Bước | Tên |
|---|---|
| 01 | Bảng tổng hợp, không thuộc bước nào |

## Bước 01 — Toán

**Ngày 1–2** · **Track:** 🔬 Nghiên cứu · **Số ngày:** 2

**Chủ đề từ lộ trình:** Đại số; Giải tích

> ⚠️ Chú ý

| Ngày | Chủ đề | Nội dung học | Thực hành / Đầu ra |
|---|---|---|---|
| 1 | Vector | Học vector | Code NumPy |
| 2 | [Demo] Ma trận | Học ma trận | Code matmul |

## 11. Phần khác

| 3 | Không | được | parse |
`;

describe("parseRoadmapMarkdown", () => {
  it("parses steps, meta, notes and table rows", () => {
    const r = parseRoadmapMarkdown(SAMPLE);
    expect(r.steps).toEqual([
      {
        no: 1,
        name: "Toán",
        track: "research",
        topics: ["Đại số", "Giải tích"],
        dayStart: 1,
        dayEnd: 2,
        notes: ["⚠️ Chú ý"],
      },
    ]);
    expect(r.days).toHaveLength(2);
    expect(r.days[0]).toEqual({
      dayNo: 1,
      stepNo: 1,
      title: "Vector",
      learn: "Học vector",
      practice: "Code NumPy",
      estimatedMinutes: 150,
    });
  });

  it("extracts project label from [Prefix] titles", () => {
    const day = parseRoadmapMarkdown(SAMPLE).days[1];
    expect(day.project).toBe("Demo");
    expect(day.title).toBe("Ma trận");
  });

  it("ignores rows outside step sections", () => {
    const r = parseRoadmapMarkdown(SAMPLE);
    expect(r.days.map((d) => d.dayNo)).toEqual([1, 2]);
  });

  it("handles CRLF line endings", () => {
    const r = parseRoadmapMarkdown(SAMPLE.replace(/\n/g, "\r\n"));
    expect(r.days).toHaveLength(2);
    expect(r.steps[0].dayEnd).toBe(2);
  });

  it("throws on malformed table rows", () => {
    const bad = SAMPLE.replace(
      "| 1 | Vector | Học vector | Code NumPy |",
      "| 1 | Vector | thiếu cột |",
    );
    expect(() => parseRoadmapMarkdown(bad)).toThrow(RoadmapParseError);
  });

  it("throws on non-numeric day", () => {
    const bad = SAMPLE.replace("| 1 | Vector |", "| x | Vector |");
    expect(() => parseRoadmapMarkdown(bad)).toThrow(/Số ngày không hợp lệ/);
  });
});

describe("parseTrack", () => {
  it.each([
    ["🔬 Nghiên cứu", "research"],
    ["🛠 Xây ứng dụng", "builder"],
    ["🔀 Cả hai ", "both"],
  ])("%s → %s", (label, track) => {
    expect(parseTrack(label)).toBe(track);
  });

  it("rejects unknown labels", () => {
    expect(() => parseTrack("Khác")).toThrow(RoadmapParseError);
  });
});

describe("validateRoadmap", () => {
  const valid = (): Roadmap => parseRoadmapMarkdown(SPEC);

  it("reports wrong counts", () => {
    const r = valid();
    r.days.pop();
    const errors = validateRoadmap(r);
    expect(errors).toContain("Cần 365 ngày, có 364");
    expect(errors.some((e) => e.startsWith("Bước 18 cần 79 ngày"))).toBe(true);
  });

  it("reports day outside its step range", () => {
    const r = valid();
    r.days[0].stepNo = 2;
    expect(validateRoadmap(r)).toContain("Ngày 1 nằm ngoài khoảng của bước 2");
  });

  it("reports gaps between steps", () => {
    const r = valid();
    r.steps[1].dayStart = 22;
    expect(validateRoadmap(r).some((e) => e.includes("Bước 2 bắt đầu ở ngày 22"))).toBe(true);
  });
});

describe("ROADMAP_SPEC.md → roadmap.json", () => {
  const roadmap = parseRoadmapMarkdown(SPEC);

  it("is valid: 18 steps, 365 days, each day in exactly one step", () => {
    expect(validateRoadmap(roadmap)).toEqual([]);
    expect(roadmap.steps).toHaveLength(18);
    expect(roadmap.days).toHaveLength(365);
    const covered = roadmap.days.map((d) => d.dayNo);
    expect(new Set(covered).size).toBe(365);
  });

  it("matches the allocation table in section 9", () => {
    const section9 = SPEC.split("## 9.")[1].split("## 10.")[0];
    const rows = section9
      .split(/\r?\n/)
      .filter((l) => /^\|\s*\d{2}\s*\|/.test(l))
      .map((l) => l.split("|").map((c) => c.trim()));
    expect(rows).toHaveLength(18);
    rows.forEach((cells, i) => {
      const step = roadmap.steps[i];
      expect(step.no).toBe(Number(cells[1]));
      expect(step.name).toBe(cells[2]);
      expect(step.track).toBe(parseTrack(cells[3]));
      expect(step.dayEnd - step.dayStart + 1).toBe(Number(cells[4]));
      expect(step.dayStart).toBe(Number(cells[5]));
      expect(step.dayEnd).toBe(Number(cells[6]));
    });
  });

  it("labels every step-18 day with a project", () => {
    const step18 = roadmap.days.filter((d) => d.stepNo === 18);
    expect(step18.every((d) => d.project)).toBe(true);
    expect(roadmap.days.filter((d) => d.stepNo !== 18).some((d) => d.project)).toBe(false);
  });

  it("committed data/roadmap.json is in sync with the spec", () => {
    const committed = JSON.parse(readFileSync("data/roadmap.json", "utf8"));
    expect(committed).toEqual(roadmap);
  });
});
