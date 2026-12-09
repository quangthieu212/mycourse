import type { DayKind } from "@/lib/stats";

export const DAY_KINDS: DayKind[] = ["done", "skipped", "overdue", "today", "upcoming"];

export const DAY_KIND_LABEL: Record<DayKind, string> = {
  done: "Đã xong",
  skipped: "Bỏ qua",
  overdue: "Trễ",
  today: "Hôm nay",
  upcoming: "Sắp tới",
};

/** Màu nền ô (lịch, heatmap, chú thích). */
export const DAY_KIND_BG: Record<DayKind, string> = {
  done: "bg-emerald-700 text-white",
  skipped: "bg-neutral-300 text-neutral-700 dark:bg-neutral-600 dark:text-neutral-100",
  overdue: "bg-amber-300 text-amber-950 dark:bg-amber-700 dark:text-amber-50",
  today: "bg-sky-700 text-white",
  upcoming: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
};

export function DayKindLegend() {
  return (
    <ul aria-label="Chú thích màu" className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
      {DAY_KINDS.map((k) => (
        <li key={k} className="flex items-center gap-1.5">
          <span aria-hidden className={`inline-block size-3 rounded-sm ${DAY_KIND_BG[k]}`} />
          {DAY_KIND_LABEL[k]}
        </li>
      ))}
    </ul>
  );
}
