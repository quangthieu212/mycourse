"use client";

import Link from "next/link";
import {
  currentDayNo,
  getStatus,
  overallStats,
  overdueDays,
  shiftSchedule,
  streak,
} from "@/lib/progress";
import { getDay, getStep, getTotalDays, padStepNo } from "@/lib/roadmap";
import { calendarDate, diffDays, formatDateVi, localISODate } from "@/lib/schedule";
import { updateUserState, useUserState } from "@/lib/store";
import type { Day } from "@/types";
import { DayTracker, StatusPill } from "./DayTracker";
import { Onboarding } from "./Onboarding";
import { ProgressBar } from "./ProgressBar";
import { TrackBadge } from "./TrackBadge";

function LessonCard({ day, date }: { day: Day; date: string }) {
  const step = getStep(day.stepNo)!;
  return (
    <section
      aria-labelledby="today-lesson"
      className="rounded-xl border border-neutral-200 p-5 dark:border-neutral-800"
    >
      <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
        <span className="font-mono">{`Ngày ${day.dayNo}/${getTotalDays()} · ${formatDateVi(date)}`}</span>
        <TrackBadge track={step.track} />
        <Link href={`/steps/${step.no}/`} className="hover:underline">
          {`Bước ${padStepNo(step.no)} — ${step.name}`}
        </Link>
      </div>
      <h2 id="today-lesson" className="mt-2 text-xl font-bold">
        <Link href={`/day/${day.dayNo}/`} className="hover:underline">
          {day.project ? `[${day.project}] ${day.title}` : day.title}
        </Link>
      </h2>
      <dl className="mt-3 space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-sky-700 dark:text-sky-400">Học</dt>
          <dd>{day.learn}</dd>
        </div>
        <div>
          <dt className="font-semibold text-emerald-700 dark:text-emerald-400">
            Thực hành / Đầu ra
          </dt>
          <dd>{day.practice}</dd>
        </div>
      </dl>
    </section>
  );
}

export function TodayView() {
  const state = useUserState();

  if (!state) {
    return (
      <div
        aria-busy="true"
        className="h-64 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-900"
      />
    );
  }
  if (!state.startDate) return <Onboarding />;

  const total = getTotalDays();
  const today = localISODate();
  const current = currentDayNo(state, today)!;
  const overdue = overdueDays(state, today, total);
  const stats = overallStats(state, total);
  const notStarted = current < 1;
  const finished = current > total;
  const dayNo = Math.min(Math.max(current, 1), total);
  const day = getDay(dayNo)!;
  const tomorrow = !finished && dayNo < total ? getDay(dayNo + 1) : undefined;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Hôm nay</h1>
        <p className="mt-1 text-neutral-600 dark:text-neutral-400">{formatDateVi(today)}</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
          <ProgressBar value={stats.percent} label="Tiến độ tổng" />
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            {`${stats.done}/${total - stats.skipped} ngày`}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
          <p className="text-2xl font-bold tabular-nums" data-testid="streak">
            {streak(state, today, total)}
          </p>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">Ngày liên tiếp (streak)</p>
        </div>
        <div className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
          <p className="text-2xl font-bold tabular-nums" data-testid="overdue-count">
            {overdue.length}
          </p>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">Ngày đang trễ</p>
        </div>
      </div>

      {overdue.length > 0 && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
        >
          <p>
            {`Bạn đang trễ ${overdue.length} ngày. `}
            <Link href={`/day/${overdue[0]}/`} className="font-medium underline">
              {`Học bù ngày ${overdue[0]}`}
            </Link>
          </p>
          <button
            type="button"
            onClick={() => updateUserState((s) => shiftSchedule(s, overdue.length))}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
          >
            {`Dời lịch ${overdue.length} ngày`}
          </button>
        </div>
      )}

      {notStarted && (
        <p
          role="status"
          className="rounded-xl bg-sky-50 p-4 text-sky-900 dark:bg-sky-950 dark:text-sky-100"
        >
          {`Lộ trình bắt đầu ngày ${formatDateVi(calendarDate(1, state))} (còn ${diffDays(today, calendarDate(1, state))} ngày). Bạn có thể học trước bài đầu tiên.`}
        </p>
      )}
      {finished && (
        <p
          role="status"
          className="rounded-xl bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"
        >
          Đã qua ngày cuối của lộ trình. Hãy hoàn tất các ngày còn trễ!
        </p>
      )}

      <div>
        <LessonCard day={day} date={calendarDate(day.dayNo, state)} />
        <DayTracker key={day.dayNo} dayNo={day.dayNo} project={day.project} />
      </div>

      {tomorrow && (
        <section
          aria-labelledby="tomorrow"
          className="rounded-xl border border-dashed border-neutral-300 p-4 dark:border-neutral-700"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="tomorrow"
              className="text-sm font-semibold text-neutral-600 dark:text-neutral-400"
            >
              {`Ngày mai · ${formatDateVi(calendarDate(tomorrow.dayNo, state))}`}
            </h2>
            <StatusPill status={getStatus(state, tomorrow.dayNo)} />
          </div>
          <Link href={`/day/${tomorrow.dayNo}/`} className="mt-1 block font-medium hover:underline">
            {`Ngày ${tomorrow.dayNo}: ${tomorrow.title}`}
          </Link>
        </section>
      )}
    </div>
  );
}
