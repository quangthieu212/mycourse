import { StepCard } from "@/components/StepCard";
import { getSteps, getTotalDays } from "@/lib/roadmap";

export default function Home() {
  const steps = getSteps();
  return (
    <>
      <h1 className="text-3xl font-bold">Lộ trình AI Engineer 2027</h1>
      <p className="mt-2 text-neutral-600 dark:text-neutral-400">
        {steps.length} bước · {getTotalDays()} ngày · khoảng 2–3 giờ mỗi ngày.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step) => (
          <li key={step.no} className="flex">
            <StepCard step={step} />
          </li>
        ))}
      </ul>
    </>
  );
}
