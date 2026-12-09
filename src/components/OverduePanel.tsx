"use client";

import Link from "next/link";
import { useState } from "react";
import { matchesTrack, shiftSchedule, skipDays, suggestSkips } from "@/lib/progress";
import { getDay, getStep, TRACK_LABEL } from "@/lib/roadmap";
import { updateUserState } from "@/lib/store";
import type { Track, UserState } from "@/types";

function trackOf(dayNo: number): Track {
  return getStep(getDay(dayNo)!.stepNo)!.track;
}

/** Banner ngày trễ với 2 lựa chọn của §6: dồn lịch hoặc bỏ qua ngày ít quan trọng. */
export function OverduePanel({ state, overdue }: { state: UserState; overdue: number[] }) {
  const [selected, setSelected] = useState<Set<number> | null>(null);
  const n = overdue.length;

  function toggle(d: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(d)) next.delete(d);
      else next.add(d);
      return next;
    });
  }

  return (
    <div
      role="status"
      className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          {`Bạn đang trễ ${n} ngày. `}
          <Link href={`/day/${overdue[0]}/`} className="font-medium underline">
            {`Học bù ngày ${overdue[0]}`}
          </Link>
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateUserState((s) => shiftSchedule(s, n))}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
          >
            {`Dồn lịch ${n} ngày`}
          </button>
          <button
            type="button"
            aria-expanded={selected !== null}
            aria-controls="skip-panel"
            onClick={() =>
              setSelected((prev) =>
                prev ? null : new Set(suggestSkips(overdue, trackOf, state.track)),
              )
            }
            className="rounded-lg border border-amber-600 px-4 py-2 text-sm font-medium hover:bg-amber-100 dark:hover:bg-amber-900"
          >
            Bỏ qua ngày ít quan trọng…
          </button>
        </div>
      </div>

      {selected && (
        <fieldset
          id="skip-panel"
          className="mt-4 border-t border-amber-300 pt-3 dark:border-amber-800"
        >
          <legend className="sr-only">Chọn ngày muốn bỏ qua</legend>
          <p className="text-sm">
            Đã chọn sẵn các ngày khác track bạn theo đuổi (nếu có). Ngày bỏ qua không tính vào %
            hoàn thành.
          </p>
          <ul className="mt-2 max-h-60 space-y-1 overflow-y-auto text-sm">
            {overdue.map((d) => {
              const track = trackOf(d);
              return (
                <li key={d}>
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={selected.has(d)}
                      onChange={() => toggle(d)}
                      className="mt-1"
                    />
                    <span>
                      {`Ngày ${d}: ${getDay(d)!.title} `}
                      <span className="opacity-75">
                        {`(${TRACK_LABEL[track]}${matchesTrack(track, state.track) ? "" : " · khác track"})`}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            disabled={selected.size === 0}
            onClick={() => {
              updateUserState((s) => skipDays(s, [...selected]));
              setSelected(null);
            }}
            className="mt-3 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
          >
            {`Bỏ qua ${selected.size} ngày đã chọn`}
          </button>
        </fieldset>
      )}
    </div>
  );
}
