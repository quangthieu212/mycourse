/**
 * Sinh data/roadmap.json từ docs/ROADMAP_SPEC.md.
 *   npm run parse          # ghi file
 *   npm run parse -- --check  # chỉ kiểm tra file hiện tại có khớp tài liệu không
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseRoadmapMarkdown, validateRoadmap } from "../src/lib/roadmap-parser";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = resolve(root, "docs/ROADMAP_SPEC.md");
const OUTPUT = resolve(root, "data/roadmap.json");

function main(): void {
  const roadmap = parseRoadmapMarkdown(readFileSync(SOURCE, "utf8"));
  const errors = validateRoadmap(roadmap);
  if (errors.length > 0) {
    console.error(`roadmap không hợp lệ (${errors.length} lỗi):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  const json = JSON.stringify(roadmap, null, 2) + "\n";

  if (process.argv.includes("--check")) {
    const existing = existsSync(OUTPUT) ? readFileSync(OUTPUT, "utf8") : "";
    if (existing !== json) {
      console.error("data/roadmap.json lệch với docs/ROADMAP_SPEC.md — chạy `npm run parse`.");
      process.exit(1);
    }
    console.log("data/roadmap.json khớp tài liệu.");
    return;
  }

  mkdirSync(dirname(OUTPUT), { recursive: true });
  writeFileSync(OUTPUT, json, "utf8");
  console.log(
    `Đã ghi ${roadmap.steps.length} bước, ${roadmap.days.length} ngày → data/roadmap.json`,
  );
}

main();
