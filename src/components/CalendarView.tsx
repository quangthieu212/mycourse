"use client";

import Link from "next/link";
import { useState } from "react";
import { getDay } from "@/lib/roadmap";
import { addDays, calendarDate, formatDateVi, localISODate } from "@/lib/schedule";
import {
  addMonths,
  dayKind,
  dayNoAt,
  monthGrid,
  monthKey,
  monthLabel,
  monthStats,
  scheduleMonths,
  weekDates,
  weekLabel,
  weekStart,
} from "@/lib/stats";
import { useUserState } from "@/lib/store";
import type { UserState } from "@/types";
import { DAY_KIND_BG, DAY_KIND_LABEL, DayKindLegend } from "./DayKindLegend";
import { LoadingBlock, NeedsSetup } from "./NeedsSetup";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export function CalendarView({ totalDays }: { totalDays: number }) {
  const state = useUserState();
  const [selected, setSelected] = useState<string | null>(null);
  const [mode, setMode] = useState<"month" | "week">("month");
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);

  if (!state) return <LoadingBlock />;
  if (!state.startDate) return <NeedsSetup />;

  const today = localISODate();
  const months = scheduleMonths(state, totalDays);
  const first = months[0];
  const last = months[months.length - 1];
  const clamp = (m: string) => (m < first ? first : m > last ? last : m);
  const month = clamp(selected ?? monthKey(today));
  const stat = monthStats(state, totalDays).find((s) => s.month === month);

  const firstWeek = weekStart(calendarDate(1, state));
  const lastWeek = weekStart(calendarDate(totalDays, state));
  const clampWeek = (w: string) => (w < firstWeek ? firstWeek : w > lastWeek ? lastWeek : w);
  const week = clampWeek(selectedWeek ?? weekStart(today));

  const navBtn =
    "rounded-lg border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-transparent dark:border-neutral-700 dark:hover:bg-neutral-800";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div role="group" aria-label="Chế độ xem" className="flex gap-2">
        {(["month", "week"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={`${navBtn} aria-pressed:bg-neutral-900 aria-pressed:text-white dark:aria-pressed:bg-neutral-100 dark:aria-pressed:text-neutral-900`}
          >
            {m === "month" ? "Tháng" : "Tuần"}
          </button>
        ))}
      </div>

      {mode === "week" ? (
        <WeekPanel
          state={state}
          totalDays={totalDays}
          today={today}
          week={week}
          navBtn={navBtn}
          canPrev={week !== firstWeek}
          canNext={week !== lastWeek}
          isCurrent={week === clampWeek(weekStart(today))}
          onPrev={() => setSelectedWeek(addDays(week, -7))}
          onNext={() => setSelectedWeek(addDays(week, 7))}
          onCurrent={() => setSelectedWeek(null)}
        />
      ) : (
        <>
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
        </>
      )}

      <DayKindLegend />
    </div>
  );
}

interface WeekPanelProps {
  state: UserState;
  totalDays: number;
  today: string;
  week: string;
  navBtn: string;
  canPrev: boolean;
  canNext: boolean;
  isCurrent: boolean;
  onPrev: () => void;
  onNext: () => void;
  onCurrent: () => void;
}

/** Xem theo tuần (F4): danh sách 7 ngày với chủ đề và trạng thái. */
function WeekPanel(p: WeekPanelProps) {
  const label = weekLabel(p.week);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold" aria-live="polite" data-testid="calendar-week">
          {label}
        </h2>
        <div className="flex gap-2">
          <button type="button" className={p.navBtn} disabled={!p.canPrev} onClick={p.onPrev}>
            ‹ Tuần trước
          </button>
          <button type="button" className={p.navBtn} disabled={p.isCurrent} onClick={p.onCurrent}>
            Tuần này
          </button>
          <button type="button" className={p.navBtn} disabled={!p.canNext} onClick={p.onNext}>
            Tuần sau ›
          </button>
        </div>
      </div>
      <ol aria-label={label} className="space-y-2">
        {weekDates(p.week).map((date, i) => {
          const dayNo = dayNoAt(p.state, date, p.totalDays);
          const isToday = date === p.today;
          const head = (
            <span className="w-24 shrink-0 font-medium">
              {`${WEEKDAYS[i]} ${date.slice(8)}/${date.slice(5, 7)}`}
            </span>
          );
          if (!dayNo) {
            return (
              <li
                key={date}
                className="flex items-center gap-3 rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400"
              >
                {head}
                <span>Ngoài lộ trình</span>
              </li>
            );
          }
          const kind = dayKind(p.state, dayNo, p.today);
          const day = getDay(dayNo);
          return (
            <li key={date}>
              <Link
                href={`/day/${dayNo}/`}
                data-kind={kind}
                aria-current={isToday ? "date" : undefined}
                className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-3 py-2 text-sm hover:opacity-80 ${DAY_KIND_BG[kind]} ${isToday ? "ring-2 ring-sky-600 ring-offset-2 dark:ring-offset-neutral-950" : ""}`}
              >
                {head}
                <span className="font-mono">{`#${dayNo}`}</span>
                <span className="min-w-0 flex-1">{day?.title}</span>
                <span className="text-xs font-medium">{DAY_KIND_LABEL[kind]}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
