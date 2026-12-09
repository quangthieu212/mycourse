"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDateVi, localISODate } from "@/lib/schedule";
import {
  addMonths,
  dayKind,
  dayNoAt,
  monthGrid,
  monthKey,
  monthLabel,
  monthStats,
  scheduleMonths,
} from "@/lib/stats";
import { useUserState } from "@/lib/store";
import { DAY_KIND_BG, DAY_KIND_LABEL, DayKindLegend } from "./DayKindLegend";
import { LoadingBlock, NeedsSetup } from "./NeedsSetup";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export function CalendarView({ totalDays }: { totalDays: number }) {
  const state = useUserState();
  const [selected, setSelected] = useState<string | null>(null);

  if (!state) return <LoadingBlock />;
  if (!state.startDate) return <NeedsSetup />;

  const today = localISODate();
  const months = scheduleMonths(state, totalDays);
  const first = months[0];
  const last = months[months.length - 1];
  const clamp = (m: string) => (m < first ? first : m > last ? last : m);
  const month = clamp(selected ?? monthKey(today));
  const stat = monthStats(state, totalDays).find((s) => s.month === month);

  const navBtn =
    "rounded-lg border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-transparent dark:border-neutral-700 dark:hover:bg-neutral-800";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold" aria-live="polite" data-testid="calendar-month">
          {monthLabel(month)}
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            className={navBtn}
            disabled={month === first}
            onClick={() => setSelected(addMonths(month, -1))}
          >
            ‹ Tháng trước
          </button>
          <button
            type="button"
            className={navBtn}
            disabled={month === clamp(monthKey(today))}
            onClick={() => setSelected(null)}
          >
            Tháng này
          </button>
          <button
            type="button"
            className={navBtn}
            disabled={month === last}
            onClick={() => setSelected(addMonths(month, 1))}
          >
            Tháng sau ›
          </button>
        </div>
      </div>

      {stat && (
        <p
          className="text-sm text-neutral-600 dark:text-neutral-400"
          data-testid="calendar-summary"
        >
          {`${stat.done}/${stat.total} ngày đã xong · ${stat.skipped} bỏ qua · ${Math.round(stat.percent * 100)}%`}
        </p>
      )}

      <div role="grid" aria-label={`Lịch ${monthLabel(month)}`} className="space-y-1">
        <div role="row" className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map((w) => (
            <div
              key={w}
              role="columnheader"
              className="py-1 text-center text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              {w}
            </div>
          ))}
        </div>
        {monthGrid(month).map((week, i) => (
          <div role="row" key={i} className="grid grid-cols-7 gap-1">
            {week.map((date, j) => {
              if (!date) return <div role="gridcell" key={j} />;
              const dayNo = dayNoAt(state, date, totalDays);
              const isToday = date === today;
              const ring = isToday
                ? "ring-2 ring-sky-600 ring-offset-2 dark:ring-offset-neutral-950"
                : "";
              const dateNum = Number(date.slice(8));
              if (!dayNo) {
                return (
                  <div
                    role="gridcell"
                    key={j}
                    className={`flex aspect-square flex-col rounded-lg p-1.5 text-xs text-neutral-400 sm:text-sm dark:text-neutral-600 ${ring}`}
                  >
                    {dateNum}
                  </div>
                );
              }
              const kind = dayKind(state, dayNo, today);
              return (
                <div role="gridcell" key={j}>
                  <Link
                    href={`/day/${dayNo}/`}
                    data-kind={kind}
                    aria-current={isToday ? "date" : undefined}
                    className={`flex aspect-square flex-col justify-between rounded-lg p-1.5 text-xs hover:opacity-80 sm:text-sm ${DAY_KIND_BG[kind]} ${ring}`}
                  >
                    <span aria-hidden className="font-medium">
                      {dateNum}
                    </span>
                    <span
                      aria-hidden
                      className="self-end font-mono text-[10px] sm:text-xs"
                    >{`#${dayNo}`}</span>
                    <span className="sr-only">{`${formatDateVi(date)}: ngày học ${dayNo}, ${DAY_KIND_LABEL[kind]}`}</span>
                  </Link>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <DayKindLegend />
    </div>
  );
}
