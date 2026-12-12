"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  getChecklist,
  getNote,
  getStatus,
  setDayStatus,
  setNote,
  toggleChecklist,
} from "@/lib/progress";
import { updateUserState, useUserState } from "@/lib/store";
import type { ChecklistKey, DayStatus } from "@/types";

// react-markdown + remark (~47 kB gzip) chỉ cần khi xem trước ghi chú,
// nên tách ra chunk riêng thay vì nạp sẵn trên /today và /day/*.
const MarkdownView = dynamic(() => import("./MarkdownView").then((m) => m.MarkdownView), {
  ssr: false,
  loading: () => <p className="text-sm text-neutral-500 dark:text-neutral-400">Đang tải…</p>,
});

const CHECKLIST_ITEMS: { key: ChecklistKey; label: string }[] = [
  { key: "learn", label: "Học" },
  { key: "practice", label: "Thực hành" },
  { key: "output", label: "Đầu ra" },
];

const STATUS_LABEL: Record<DayStatus, string> = {
  todo: "Chưa học",
  done: "Đã hoàn thành",
  skipped: "Đã bỏ qua",
};

const STATUS_CLASS: Record<DayStatus, string> = {
  todo: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  done: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100",
  skipped: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100",
};

const BUTTON =
  "rounded-lg px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-50";

export function StatusPill({ status }: { status: DayStatus }) {
  return (
    <span
      data-testid="day-status"
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Checklist, nút trạng thái và ghi chú của một ngày — dữ liệu lưu trong localStorage. */
export function DayTracker({ dayNo, project }: { dayNo: number; project?: string }) {
  const state = useUserState();

  if (!state) {
    return (
      <div
        aria-busy="true"
        className="mt-6 h-40 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-900"
      />
    );
  }

  const status = getStatus(state, dayNo);
  const checklist = getChecklist(state, dayNo);
  const set = (s: DayStatus) => updateUserState((st) => setDayStatus(st, dayNo, s));

  return (
    <div className="mt-6 space-y-4">
      <section
        aria-labelledby={`checklist-${dayNo}`}
        className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id={`checklist-${dayNo}`} className="font-semibold">
            Checklist
          </h2>
          <StatusPill status={status} />
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {CHECKLIST_ITEMS.map(({ key, label }) => (
            <li key={key}>
              <label className="flex cursor-pointer items-center gap-2 py-1">
                <input
                  type="checkbox"
                  checked={checklist[key]}
                  onChange={() => updateUserState((st) => toggleChecklist(st, dayNo, key))}
                  className="h-5 w-5 accent-emerald-600"
                />
                {label}
              </label>
            </li>
          ))}
        </ul>
        {project && status !== "done" && (
          <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
            Mốc dự án {project}: nhớ ghi link repo/demo vào ghi chú khi hoàn thành.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {status === "todo" ? (
            <>
              <button
                type="button"
                onClick={() => set("done")}
                className={`${BUTTON} bg-emerald-700 text-white hover:bg-emerald-800`}
              >
                Hoàn thành ngày
              </button>
              <button
                type="button"
                onClick={() => set("skipped")}
                className={`${BUTTON} border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800`}
              >
                Bỏ qua
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => set("todo")}
              className={`${BUTTON} border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800`}
            >
              Đánh dấu chưa học
            </button>
          )}
        </div>
      </section>

      <NoteEditor dayNo={dayNo} note={getNote(state, dayNo)} />
    </div>
  );
}

function NoteEditor({ dayNo, note }: { dayNo: number; note: string }) {
  const [mode, setMode] = useState<"write" | "preview">(note ? "preview" : "write");
  const tab = (active: boolean) =>
    `rounded-md px-3 py-1 text-sm ${active ? "bg-neutral-200 font-medium dark:bg-neutral-700" : "hover:bg-neutral-100 dark:hover:bg-neutral-800"}`;

  return (
    <section
      aria-labelledby={`note-${dayNo}`}
      className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`note-${dayNo}`} className="font-semibold">
          Ghi chú
        </h2>
        <div role="group" aria-label="Chế độ ghi chú" className="flex gap-1">
          <button
            type="button"
            aria-pressed={mode === "write"}
            onClick={() => setMode("write")}
            className={tab(mode === "write")}
          >
            Viết
          </button>
          <button
            type="button"
            aria-pressed={mode === "preview"}
            onClick={() => setMode("preview")}
            className={tab(mode === "preview")}
          >
            Xem trước
          </button>
        </div>
      </div>
      {mode === "write" ? (
        <>
          <textarea
            aria-label="Nội dung ghi chú (Markdown)"
            value={note}
            onChange={(e) => updateUserState((st) => setNote(st, dayNo, e.target.value))}
            rows={6}
            placeholder="Ghi lại điều đã học, link repo/notebook… (hỗ trợ Markdown)"
            className="mt-3 w-full rounded-lg border border-neutral-300 bg-transparent p-3 font-mono text-sm dark:border-neutral-700"
          />
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Tự động lưu trên trình duyệt này.
          </p>
        </>
      ) : (
        <div data-testid="note-preview" className="mt-3">
          {note ? (
            <MarkdownView source={note} />
          ) : (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Chưa có ghi chú.</p>
          )}
        </div>
      )}
    </section>
  );
}
