import type { Metadata } from "next";
import { ProgressView } from "@/components/ProgressView";
import { getSteps, getTotalDays } from "@/lib/roadmap";

export const metadata: Metadata = { title: "Tiến độ" };

export default function ProgressPage() {
  const steps = getSteps().map(({ no, name, dayStart, dayEnd }) => ({
    no,
    name,
    dayStart,
    dayEnd,
  }));
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Tiến độ</h1>
      <ProgressView steps={steps} totalDays={getTotalDays()} />
    </>
  );
}
