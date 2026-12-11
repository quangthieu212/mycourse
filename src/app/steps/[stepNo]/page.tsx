import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StepSkipControl } from "@/components/StepSkipControl";
import { TrackBadge } from "@/components/TrackBadge";
import { getDaysOfStep, getStep, getSteps, padStepNo, parseRouteNumber } from "@/lib/roadmap";

type Params = Promise<{ stepNo: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getSteps().map((s) => ({ stepNo: String(s.no) }));
}

function loadStep(raw: string) {
  const no = parseRouteNumber(raw);
  const step = no === undefined ? undefined : getStep(no);
  if (!step) notFound();
  return step;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const step = loadStep((await params).stepNo);
  return { title: `Bước ${padStepNo(step.no)} — ${step.name}` };
}

export default async function StepPage({ params }: { params: Params }) {
  const step = loadStep((await params).stepNo);
  const days = getDaysOfStep(step.no);
  const prev = getStep(step.no - 1);
  const next = getStep(step.no + 1);

  return (
    <article>
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-600 dark:text-neutral-400">
        <Link href="/" className="hover:underline">
          Lộ trình
        </Link>{" "}
        / Bước {padStepNo(step.no)}
      </nav>

      <header className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">
          Bước {padStepNo(step.no)} — {step.name}
        </h1>
        <TrackBadge track={step.track} />
      </header>
      <p className="mt-2 text-neutral-600 dark:text-neutral-400">
        Ngày {step.dayStart}–{step.dayEnd} · {days.length} ngày
      </p>
      <StepSkipControl step={{ dayStart: step.dayStart, dayEnd: step.dayEnd }} />

      {step.notes.map((note) => (
        <p
          key={note}
          role="note"
          className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
        >
          {note}
        </p>
      ))}

      <section className="mt-6" aria-labelledby="topics">
        <h2 id="topics" className="text-lg font-semibold">
          Chủ đề
        </h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {step.topics.map((t) => (
            <li key={t} className="rounded-md bg-neutral-100 px-2 py-1 text-sm dark:bg-neutral-800">
              {t}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="days">
        <h2 id="days" className="text-lg font-semibold">
          Danh sách ngày
        </h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-neutral-200 dark:border-neutral-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-neutral-50 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
              <tr>
                <th scope="col" className="w-16 px-3 py-2 font-medium">
                  Ngày
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Chủ đề
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Thực hành / Đầu ra
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {days.map((d) => (
                <tr key={d.dayNo} className="hover:bg-neutral-50 dark:hover:bg-neutral-900">
                  <td className="px-3 py-2 font-mono tabular-nums">{d.dayNo}</td>
                  <td className="px-3 py-2">
                    <Link
                      href={`/day/${d.dayNo}/`}
                      className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      {d.project && (
                        <span className="mr-1 text-neutral-500 dark:text-neutral-400">
                          [{d.project}]
                        </span>
                      )}
                      {d.title}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-neutral-700 dark:text-neutral-300">{d.practice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <nav aria-label="Chuyển bước" className="mt-8 flex justify-between gap-4 text-sm">
        {prev ? (
          <Link href={`/steps/${prev.no}/`} className="hover:underline" rel="prev">
            ← Bước {padStepNo(prev.no)}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/steps/${next.no}/`} className="hover:underline" rel="next">
            Bước {padStepNo(next.no)} →
          </Link>
        )}
      </nav>
    </article>
  );
}
