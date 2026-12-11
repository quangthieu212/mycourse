"use client";

import { useState } from "react";
import { backupFileName, parseBackup, serializeState } from "@/lib/backup";
import { updateSettings } from "@/lib/progress";
import { TRACK_LABEL } from "@/lib/roadmap";
import { calendarDate, formatDateVi, isISODate, localISODate } from "@/lib/schedule";
import { createDefaultState, isReminderTime } from "@/lib/storage";
import { updateUserState, useUserState } from "@/lib/store";
import type { UserState } from "@/types";
import { LoadingBlock, NeedsSetup } from "./NeedsSetup";

const TRACK_OPTIONS: { value: UserState["track"]; label: string }[] = [
  { value: "all", label: "Tất cả (học đủ 365 ngày)" },
  { value: "research", label: TRACK_LABEL.research },
  { value: "builder", label: TRACK_LABEL.builder },
];

const FIELD =
  "mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 dark:border-neutral-700 dark:bg-neutral-950";
const CARD = "space-y-4 rounded-xl border border-neutral-200 p-5 dark:border-neutral-800";
const BTN =
  "rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800";

function ScheduleForm({ state, totalDays }: { state: UserState; totalDays: number }) {
  const [startDate, setStartDate] = useState(state.startDate);
  const [track, setTrack] = useState<UserState["track"]>(
    state.track === "both" ? "all" : state.track,
  );
  const [minutes, setMinutes] = useState(String(state.minutesPerDay));
  const [reminderOn, setReminderOn] = useState(state.reminderTime !== "");
  const [reminder, setReminder] = useState(state.reminderTime || "20:00");
  const [saved, setSaved] = useState(false);
  const minutesNo = Number(minutes);
  const valid =
    isISODate(startDate) &&
    Number.isInteger(minutesNo) &&
    minutesNo > 0 &&
    (!reminderOn || isReminderTime(reminder));

  return (
    <form
      aria-labelledby="schedule-title"
      className={CARD}
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        updateUserState((s) =>
          updateSettings(s, {
            startDate,
            track,
            minutesPerDay: minutesNo,
            reminderTime: reminderOn ? reminder : "",
          }),
        );
        setSaved(true);
      }}
    >
      <h2 id="schedule-title" className="text-lg font-semibold">
        Lịch học
      </h2>
      <label className="block">
        <span className="font-medium">Ngày bắt đầu</span>
        <input
          type="date"
          required
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setSaved(false);
          }}
          className={FIELD}
        />
      </label>
      <label className="block">
        <span className="font-medium">Hướng đi (track)</span>
        <select
          value={track}
          onChange={(e) => {
            setTrack(e.target.value as UserState["track"]);
            setSaved(false);
          }}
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
        <span className="font-medium">Thời lượng mỗi ngày (phút)</span>
        <input
          type="number"
          required
          min={15}
          step={15}
          value={minutes}
          onChange={(e) => {
            setMinutes(e.target.value);
            setSaved(false);
          }}
          className={FIELD}
        />
      </label>
      <fieldset className="space-y-2">
        <legend className="font-medium">Giờ nhắc học</legend>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={reminderOn}
            onChange={(e) => {
              setReminderOn(e.target.checked);
              setSaved(false);
            }}
            className="size-4"
          />
          <span>Bật giờ nhắc</span>
        </label>
        {reminderOn && (
          <label className="block">
            <span className="text-sm">Giờ nhắc mỗi ngày</span>
            <input
              type="time"
              required
              value={reminder}
              onChange={(e) => {
                setReminder(e.target.value);
                setSaved(false);
              }}
              className={FIELD}
            />
          </label>
        )}
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          Hiện chỉ lưu giờ bạn chọn (kèm trong bản sao lưu JSON); thông báo nhắc sẽ có ở giai đoạn
          2.
        </p>
      </fieldset>
      <p className="text-sm text-neutral-600 dark:text-neutral-400" data-testid="schedule-range">
        {`Lịch hiện tại: ${formatDateVi(calendarDate(1, state))} → ${formatDateVi(calendarDate(totalDays, state))}`}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!valid}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          Lưu thay đổi
        </button>
        {saved && (
          <span role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
            Đã lưu. Tiến độ đã có được giữ nguyên.
          </span>
        )}
      </div>
      {state.shiftDays !== 0 && (
        <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
          <p className="text-sm">{`Lịch đang được dồn thêm ${state.shiftDays} ngày.`}</p>
          <button
            type="button"
            className={BTN}
            onClick={() => updateUserState((s) => updateSettings(s, { shiftDays: 0 }))}
          >
            Đặt lại về 0
          </button>
        </div>
      )}
    </form>
  );
}

function BackupSection({ state, onImported }: { state: UserState; onImported: () => void }) {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function exportJson() {
    const blob = new Blob([serializeState(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = backupFileName(localISODate());
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJson(file: File) {
    const parsed = parseBackup(await file.text());
    if (!parsed) {
      setMessage({ ok: false, text: "File không hợp lệ. Dữ liệu hiện tại không bị thay đổi." });
      return;
    }
    updateUserState(() => parsed);
    onImported();
    const done = Object.values(parsed.progress).filter((p) => p.status === "done").length;
    setMessage({ ok: true, text: `Đã nhập dữ liệu: ${done} ngày đã xong.` });
  }

  return (
    <section aria-labelledby="backup-title" className={CARD}>
      <h2 id="backup-title" className="text-lg font-semibold">
        Sao lưu dữ liệu
      </h2>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Tiến độ chỉ lưu trên trình duyệt này. Xuất file JSON để sao lưu hoặc chuyển sang máy khác.
        Nhập file sẽ ghi đè dữ liệu hiện tại.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={BTN} onClick={exportJson}>
          Xuất JSON
        </button>
        <label
          className={`${BTN} cursor-pointer focus-within:ring-2 focus-within:ring-emerald-500`}
        >
          Nhập JSON
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void importJson(file);
            }}
          />
        </label>
      </div>
      {message && (
        <p
          role={message.ok ? "status" : "alert"}
          className={
            message.ok
              ? "text-sm text-emerald-700 dark:text-emerald-400"
              : "text-sm text-red-700 dark:text-red-400"
          }
        >
          {message.text}
        </p>
      )}
    </section>
  );
}

function ResetSection({ onReset }: { onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <section aria-labelledby="reset-title" className={CARD}>
      <h2 id="reset-title" className="text-lg font-semibold">
        Đặt lại
      </h2>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Xoá toàn bộ tiến độ, ghi chú và cài đặt trên trình duyệt này. Nên xuất JSON trước khi đặt
        lại.
      </p>
      {!confirming ? (
        <div>
          <button type="button" className={BTN} onClick={() => setConfirming(true)}>
            Đặt lại toàn bộ dữ liệu…
          </button>
        </div>
      ) : (
        <div role="group" aria-labelledby="reset-confirm" className="space-y-3">
          <p id="reset-confirm" className="text-sm font-medium text-red-700 dark:text-red-400">
            Thao tác này không thể hoàn tác. Bạn chắc chắn muốn xoá?
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              autoFocus
              className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              onClick={() => {
                updateUserState(() => createDefaultState());
                setConfirming(false);
                onReset();
              }}
            >
              Xoá dữ liệu
            </button>
            <button type="button" className={BTN} onClick={() => setConfirming(false)}>
              Huỷ
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export function SettingsView({ totalDays }: { totalDays: number }) {
  const state = useUserState();
  // Tăng sau mỗi lần nhập file để form lịch học đọc lại giá trị mới.
  const [imports, setImports] = useState(0);
  return (
    <div className="mt-6 max-w-xl space-y-6">
      {!state ? (
        <LoadingBlock />
      ) : !state.startDate ? (
        <NeedsSetup />
      ) : (
        <ScheduleForm key={imports} state={state} totalDays={totalDays} />
      )}
      {state && <BackupSection state={state} onImported={() => setImports((n) => n + 1)} />}
      {state?.startDate && <ResetSection onReset={() => setImports((n) => n + 1)} />}
    </div>
  );
}
