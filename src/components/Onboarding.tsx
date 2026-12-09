"use client";

import { useState } from "react";
import { TRACK_LABEL } from "@/lib/roadmap";
import { completeOnboarding } from "@/lib/progress";
import { isISODate } from "@/lib/schedule";
import { DEFAULT_MINUTES_PER_DAY, DEFAULT_START_DATE } from "@/lib/storage";
import { updateUserState } from "@/lib/store";
import type { UserState } from "@/types";

const TRACK_OPTIONS: { value: UserState["track"]; label: string }[] = [
  { value: "all", label: "Tất cả (học đủ 365 ngày)" },
  { value: "research", label: TRACK_LABEL.research },
  { value: "builder", label: TRACK_LABEL.builder },
];

const FIELD =
  "mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 dark:border-neutral-700";

/** Onboarding 3 bước: ngày bắt đầu, track, thời lượng mỗi ngày. */
export function Onboarding() {
  const [startDate, setStartDate] = useState(DEFAULT_START_DATE);
  const [track, setTrack] = useState<UserState["track"]>("all");
  const [minutes, setMinutes] = useState(String(DEFAULT_MINUTES_PER_DAY));
  const minutesNo = Number(minutes);
  const valid = isISODate(startDate) && Number.isInteger(minutesNo) && minutesNo > 0;

  return (
    <form
      aria-labelledby="onboarding-title"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        updateUserState((s) =>
          completeOnboarding(s, { startDate, track, minutesPerDay: minutesNo }),
        );
      }}
      className="mx-auto max-w-lg space-y-5 rounded-xl border border-neutral-200 p-6 dark:border-neutral-800"
    >
      <div>
        <h1 id="onboarding-title" className="text-2xl font-bold">
          Bắt đầu lộ trình
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Thiết lập một lần, có thể đổi lại sau. Dữ liệu chỉ lưu trên trình duyệt này.
        </p>
      </div>
      <label className="block">
        <span className="font-medium">1. Ngày bắt đầu</span>
        <input
          type="date"
          required
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className={FIELD}
        />
      </label>
      <label className="block">
        <span className="font-medium">2. Hướng đi (track)</span>
        <select
          value={track}
          onChange={(e) => setTrack(e.target.value as UserState["track"])}
          className={FIELD}
        >
          {TRACK_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="font-medium">3. Thời lượng mỗi ngày (phút)</span>
        <input
          type="number"
          required
          min={15}
          step={15}
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          className={FIELD}
        />
      </label>
      <button
        type="submit"
        disabled={!valid}
        className="w-full rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        Bắt đầu
      </button>
    </form>
  );
}
