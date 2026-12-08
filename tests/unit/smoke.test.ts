import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";

describe("project setup", () => {
  it("has the roadmap spec as data source", () => {
    expect(existsSync("docs/ROADMAP_SPEC.md")).toBe(true);
  });
});
