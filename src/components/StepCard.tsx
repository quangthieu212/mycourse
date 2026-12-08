import Link from "next/link";
import { padStepNo } from "@/lib/roadmap";
import type { Step } from "@/types";
import { ProgressBar } from "./ProgressBar";
import { TrackBadge } from "./TrackBadge";

export function StepCard({ step, progress = 0 }: { step: Step; progress?: number }) {
  const dayCount = step.dayEnd - step.dayStart + 1;
  return (
    <Link
      href={`/steps/${step.no}/`}
      className="group flex w-full flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:border-emerald-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-emerald-600"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-sm text-neutral-500 dark:text-neutral-400">
          Bước {padStepNo(step.no)}
        </span>
        <TrackBadge track={step.track} />
      </div>
      <h2 className="text-base font-semibold leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
        {step.name}
      </h2>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Ngày {step.dayStart}–{step.dayEnd} · {dayCount} ngày
      </p>
      <div className="mt-auto">
        <ProgressBar value={progress} label={`Tiến độ bước ${step.no}`} />
      </div>
    </Link>
  );
}
