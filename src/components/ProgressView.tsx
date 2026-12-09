"use client";

import Link from "next/link";
import { overallStats, overdueDays, stepPercent, streak } from "@/lib/progress";
import { formatDateVi, localISODate } from "@/lib/schedule";
import { heatmapWeeks, longestStreak, monthKey, monthLabel, monthStats } from "@/lib/stats";
import { useUserState } from "@/lib/store";
import type { Step } from "@/types";
import { DAY_KIND_BG, DAY_KIND_LABEL, DayKindLegend } from "./DayKindLegend";
import { LoadingBlock, NeedsSetup } from "./NeedsSetup";
import { ProgressBar } from "./ProgressBar";

export type StepSummary = Pick<Step, "no" | "name" | "dayStart" | "dayEnd">;

const card = "rounded-xl border border-neutral-200 p-4 dark:border-neutral-800";
const muted = "text-xs text-neutral-600 dark:text-neutral-400";

function StatCard({ value, label, testId }: { value: number; label: string; testId: string }) {
  return (
    <div className={card}>
      <p className="text-2xl font-bold tabular-nums" data-testid={testId}>
        {value}
      </p>
      <p className={muted}>{label}</p>
    </div>
  );
}

export function ProgressView({ steps, totalDays }: { steps: StepSummary[]; totalDays: number }) {
  const state = useUserState();
  if (!state) return <LoadingBlock />;
  if (!state.startDate) return <NeedsSetup />;

  const today = localISODate();
  const overall = overallStats(state, totalDays);
  const months = monthStats(state, totalDays);
  const weeks = heatmapWeeks(state, totalDays, today);

  return (
    <div className="space-y-8">
      <section aria-label="Tổng quan" className="grid gap-3 sm:grid-cols-4">
        <div className={card}>
          <ProgressBar value={overall.percent} label="Tiến độ tổng" />
          <p className={`mt-1 ${muted}`} data-testid="overall-summary">
            {`${overall.done}/${overall.total - overall.skipped} ngày · ${overall.skipped} bỏ qua`}
          </p>
        </div>
        <StatCard value={streak(state, today, totalDays)} label="Streak hiện tại" testId="streak" />
        <StatCard
          value={longestStreak(state, totalDays)}
          label="Streak dài nhất"
          testId="longest-streak"
        />
        <StatCard
          value={overdueDays(state, today, totalDays).length}
          label="Ngày đang trễ"
          testId="overdue-count"
        />
      </section>

      <section aria-labelledby="heatmap-title" className="space-y-3">
        <h2 id="heatmap-title" className="text-xl font-semibold">
          Heatmap 365 ngày
        </h2>
        <div className="overflow-x-auto pb-2">
          <div className="inline-flex gap-[3px]" data-testid="heatmap">
            {weeks.map((week) => {
              const firstOfMonth = week.find((c) => c.date.endsWith("-01"));
              return (
                <div key={week[0].date} className="flex flex-col gap-[3px]">
                  <span
                    aria-hidden
                    className="h-4 w-3 overflow-visible whitespace-nowrap text-[10px] text-neutral-600 dark:text-neutral-400"
                  >
                    {firstOfMonth ? `T${Number(monthKey(firstOfMonth.date).slice(5))}` : ""}
                  </span>
                  {week.map((c) =>
                    c.dayNo && c.kind ? (
                      <Link
                        key={c.date}
                        href={`/day/${c.dayNo}/`}
                        tabIndex={-1}
                        data-kind={c.kind}
                        title={`${formatDateVi(c.date)} · Ngày ${c.dayNo} · ${DAY_KIND_LABEL[c.kind]}`}
                        className={`size-3 rounded-[3px] ${DAY_KIND_BG[c.kind]}`}
                      />
                    ) : (
                      <span key={c.date} className="size-3" />
                    ),
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <DayKindLegend />
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="by-month" className="space-y-3">
          <h2 id="by-month" className="text-xl font-semibold">
            Theo tháng
          </h2>
          <ul className="space-y-2">
            {months.map((m) => (
              <li key={m.month}>
                <div className="flex justify-between text-sm">
                  <span>{monthLabel(m.month)}</span>
                  <span className={muted}>{`${m.done}/${m.total - m.skipped} ngày`}</span>
                </div>
                <ProgressBar value={m.percent} label={monthLabel(m.month)} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="by-step" className="space-y-3">
          <h2 id="by-step" className="text-xl font-semibold">
            Theo bước
          </h2>
          <ul className="space-y-2">
            {steps.map((s) => (
              <li key={s.no}>
                <div className="flex justify-between gap-2 text-sm">
                  <Link href={`/steps/${s.no}/`} className="truncate hover:underline">
                    {`${s.no}. ${s.name}`}
                  </Link>
                  <span className={`shrink-0 ${muted}`}>{`Ngày ${s.dayStart}–${s.dayEnd}`}</span>
                </div>
                <ProgressBar value={stepPercent(state, s)} label={`Bước ${s.no}`} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
