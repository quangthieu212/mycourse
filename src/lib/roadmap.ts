import data from "../../data/roadmap.json";
import type { Day, Roadmap, Step, Track } from "@/types";

const roadmap = data as Roadmap;

export const TRACK_LABEL: Record<Track, string> = {
  research: "Nghiên cứu",
  builder: "Xây ứng dụng",
  both: "Cả hai",
};

export const TRACK_ICON: Record<Track, string> = {
  research: "🔬",
  builder: "🛠",
  both: "🔀",
};

export function getSteps(): Step[] {
  return roadmap.steps;
}

export function getStep(no: number): Step | undefined {
  return roadmap.steps.find((s) => s.no === no);
}

export function getDays(): Day[] {
  return roadmap.days;
}

export function getDay(dayNo: number): Day | undefined {
  return roadmap.days[dayNo - 1]?.dayNo === dayNo ? roadmap.days[dayNo - 1] : undefined;
}

export function getDaysOfStep(stepNo: number): Day[] {
  return roadmap.days.filter((d) => d.stepNo === stepNo);
}

export function getTotalDays(): number {
  return roadmap.days.length;
}

/** Số ngày trước/sau để điều hướng; undefined ở hai đầu. */
export function getAdjacentDays(dayNo: number): { prev?: number; next?: number } {
  return {
    prev: dayNo > 1 ? dayNo - 1 : undefined,
    next: dayNo < roadmap.days.length ? dayNo + 1 : undefined,
  };
}

/** Parse tham số route thành số nguyên dương, ngược lại trả undefined. */
export function parseRouteNumber(value: string): number | undefined {
  if (!/^\d+$/.test(value)) return undefined;
  return Number(value);
}

export function padStepNo(no: number): string {
  return String(no).padStart(2, "0");
}
