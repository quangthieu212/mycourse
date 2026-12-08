import { TRACK_ICON, TRACK_LABEL } from "@/lib/roadmap";
import type { Track } from "@/types";

const STYLES: Record<Track, string> = {
  research:
    "bg-violet-100 text-violet-800 ring-violet-200 dark:bg-violet-950 dark:text-violet-200 dark:ring-violet-800",
  builder:
    "bg-emerald-100 text-emerald-800 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-800",
  both: "bg-sky-100 text-sky-800 ring-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:ring-sky-800",
};

export function TrackBadge({ track }: { track: Track }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES[track]}`}
    >
      <span aria-hidden="true">{TRACK_ICON[track]}</span>
      {TRACK_LABEL[track]}
    </span>
  );
}
