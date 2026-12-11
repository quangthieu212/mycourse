"use client";

import { useState } from "react";
import { skipStep, stepStatusCounts, unskipStep } from "@/lib/progress";
import { updateUserState, useUserState } from "@/lib/store";
import type { Step } from "@/types";

type StepRange = Pick<Step, "dayStart" | "dayEnd">;

/** Nút "đánh dấu bỏ qua chủ đề" ở trang chi tiết bước (§5.3), có bước xác nhận và hoàn tác. */
export function StepSkipControl({ step }: { step: StepRange }) {
  const state = useUserState();
  const [confirming, setConfirming] = useState(false);
  if (!state) return null;

  const counts = stepStatusCounts(state, step);
  const btn =
    "rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800";

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
      <p data-testid="step-status-counts" className="text-neutral-600 dark:text-neutral-400">
        {`Đã học ${counts.done} · Bỏ qua ${counts.skipped} · Còn lại ${counts.todo}`}
      </p>
      {counts.todo > 0 && !confirming && (
        <button type="button" className={btn} onClick={() => setConfirming(true)}>
          Đánh dấu bỏ qua chủ đề này
        </button>
      )}
      {confirming && (
        <span
          role="group"
          aria-label="Xác nhận bỏ qua chủ đề"
          className="flex flex-wrap items-center gap-2"
        >
          <span>{`Bỏ qua ${counts.todo} ngày chưa học?`}</span>
          <button
            type="button"
            className="rounded-lg bg-amber-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-800"
            onClick={() => {
              updateUserState((s) => skipStep(s, step));
              setConfirming(false);
            }}
          >
            Xác nhận bỏ qua
          </button>
          <button type="button" className={btn} onClick={() => setConfirming(false)}>
            Hủy
          </button>
        </span>
      )}
      {counts.skipped > 0 && !confirming && (
        <button
          type="button"
          className={btn}
          onClick={() => updateUserState((s) => unskipStep(s, step))}
        >
          Hoàn tác bỏ qua
        </button>
      )}
    </div>
  );
}
