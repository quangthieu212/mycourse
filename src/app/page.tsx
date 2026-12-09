import { StepGrid } from "@/components/StepGrid";
import { getSteps, getTotalDays } from "@/lib/roadmap";

export default function Home() {
  const steps = getSteps();
  return (
    <>
      <h1 className="text-3xl font-bold">Lộ trình AI Engineer 2027</h1>
      <p className="mt-2 text-neutral-600 dark:text-neutral-400">
        {steps.length} bước · {getTotalDays()} ngày · khoảng 2–3 giờ mỗi ngày.
      </p>
      <StepGrid steps={steps} totalDays={getTotalDays()} />
    </>
  );
}
