"use client";

import { matchesTrack, overallStats, stepPercent, updateSettings } from "@/lib/progress";
import { TRACK_ICON, TRACK_LABEL } from "@/lib/roadmap";
import { updateUserState, useUserState } from "@/lib/store";
import type { Step, UserState } from "@/types";
import { ProgressBar } from "./ProgressBar";
import { StepCard } from "./StepCard";

const FILTERS: { value: UserState["track"]; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "research", label: `${TRACK_ICON.research} ${TRACK_LABEL.research}` },
  { value: "builder", label: `${TRACK_ICON.builder} ${TRACK_LABEL.builder}` },
];

/** Lưới 18 bước kèm tiến độ thật đọc từ localStorage và nút lọc theo track. */
export function StepGrid({ steps, totalDays }: { steps: Step[]; totalDays: number }) {
  const state = useUserState();
  const overall = state ? overallStats(state, totalDays) : undefined;
  const filter = state?.track === "both" ? "all" : (state?.track ?? "all");
  const visible = steps.filter((s) => matchesTrack(s.track, filter));

  return (
    <>
      <div className="mt-6 max-w-md">
        <ProgressBar value={overall?.percent ?? 0} label="Tiến độ tổng" />
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          {overall
            ? `${overall.done} ngày đã xong · ${overall.skipped} ngày bỏ qua`
            : "Đang tải tiến độ…"}
        </p>
      </div>
      <div
        role="group"
        aria-label="Lọc theo track"
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            disabled={!state}
            onClick={() => updateUserState((s) => updateSettings(s, { track: f.value }))}
            className="rounded-full border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 disabled:opacity-50 aria-pressed:border-emerald-700 aria-pressed:bg-emerald-700 aria-pressed:text-white dark:border-neutral-700 dark:hover:bg-neutral-800 dark:aria-pressed:border-emerald-500 dark:aria-pressed:bg-emerald-700"
          >
            {f.label}
          </button>
        ))}
        <span className="text-sm text-neutral-600 dark:text-neutral-400" data-testid="step-count">
          {`${visible.length}/${steps.length} bước`}
        </span>
      </div>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((step) => (
          <li key={step.no} className="flex">
            <StepCard step={step} progress={state ? stepPercent(state, step) : 0} />
          </li>
        ))}
      </ul>
    </>
  );
}
