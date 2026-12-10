import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DayTracker } from "@/components/DayTracker";
import { LessonView } from "@/components/LessonView";
import { TrackBadge } from "@/components/TrackBadge";
import {
  getAdjacentDays,
  getDay,
  getDays,
  getStep,
  getTotalDays,
  padStepNo,
  parseRouteNumber,
} from "@/lib/roadmap";
import { getLesson } from "@/lib/lessons";

type Params = Promise<{ dayNo: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getDays().map((d) => ({ dayNo: String(d.dayNo) }));
}

function loadDay(raw: string) {
  const no = parseRouteNumber(raw);
  const day = no === undefined ? undefined : getDay(no);
  const step = day && getStep(day.stepNo);
  if (!day || !step) notFound();
  return { day, step };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { day } = loadDay((await params).dayNo);
  return { title: `Ngày ${day.dayNo} — ${day.title}` };
}

export default async function DayPage({ params }: { params: Params }) {
  const { day, step } = loadDay((await params).dayNo);
  const { prev, next } = getAdjacentDays(day.dayNo);
  const lesson = getLesson(day.dayNo);

  return (
    <article className="mx-auto max-w-3xl">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-600 dark:text-neutral-400">
        <Link href="/" className="hover:underline">
          Lộ trình
        </Link>{" "}
        /{" "}
        <Link href={`/steps/${step.no}/`} className="hover:underline">
          Bước {padStepNo(step.no)} — {step.name}
        </Link>{" "}
        / Ngày {day.dayNo}
      </nav>

      <header className="mt-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-mono text-neutral-500 dark:text-neutral-400">
            {`Ngày ${day.dayNo}/${getTotalDays()}`}
          </span>
          <TrackBadge track={step.track} />
          {day.project && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-100">
              Dự án: {day.project}
            </span>
          )}
        </div>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{day.title}</h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Ước tính {day.estimatedMinutes} phút
        </p>
      </header>

      <section
        aria-labelledby="learn"
        className="mt-6 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
      >
        <h2
          id="learn"
          className="text-sm font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-400"
        >
          Nội dung học · ~1 giờ
        </h2>
        <p className="mt-2">{day.learn}</p>
      </section>

      <section
        aria-labelledby="practice"
        className="mt-4 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
      >
        <h2
          id="practice"
          className="text-sm font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400"
        >
          Thực hành / Đầu ra · 1–2 giờ
        </h2>
        <p className="mt-2">{day.practice}</p>
      </section>

      {lesson && (
        <section aria-labelledby="lesson" className="mt-8">
          <h2
            id="lesson"
            className="border-b border-neutral-200 pb-2 text-2xl font-bold dark:border-neutral-800"
          >
            Bài giảng chi tiết
          </h2>
          <div className="mt-4">
            <LessonView source={lesson} />
          </div>
        </section>
      )}

      <DayTracker dayNo={day.dayNo} project={day.project} />

      <nav
        aria-label="Chuyển ngày"
        className="mt-8 flex items-center justify-between gap-4 border-t border-neutral-200 pt-4 dark:border-neutral-800"
      >
        {prev ? (
          <Link
            href={`/day/${prev}/`}
            rel="prev"
            className="rounded-lg px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            ← Ngày {prev}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`/day/${next}/`}
            rel="next"
            className="rounded-lg px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Ngày {next} →
          </Link>
        )}
      </nav>
    </article>
  );
}
