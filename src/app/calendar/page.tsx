import type { Metadata } from "next";
import { CalendarView } from "@/components/CalendarView";
import { getTotalDays } from "@/lib/roadmap";

export const metadata: Metadata = { title: "Lịch" };

export default function CalendarPage() {
  return (
    <>
      <h1 className="mx-auto mb-6 max-w-3xl text-3xl font-bold">Lịch</h1>
      <CalendarView totalDays={getTotalDays()} />
    </>
  );
}
