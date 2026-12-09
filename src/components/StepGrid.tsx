"use client";

import { overallStats, stepPercent } from "@/lib/progress";
import { useUserState } from "@/lib/store";
import type { Step } from "@/types";
import { ProgressBar } from "./ProgressBar";
import { StepCard } from "./StepCard";

/** Lưới 18 bước kèm tiến độ thật đọc từ localStorage. */
export function StepGrid({ steps, totalDays }: { steps: Step[]; totalDays: number }) {
  const state = useUserState();
  const overall = state ? overallStats(state, totalDays) : undefined;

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
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step) => (
          <li key={step.no} className="flex">
            <StepCard step={step} progress={state ? stepPercent(state, step) : 0} />
          </li>
        ))}
      </ul>
    </>
  );
}
