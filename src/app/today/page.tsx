import type { Metadata } from "next";
import { TodayView } from "@/components/TodayView";

export const metadata: Metadata = { title: "Hôm nay" };

export default function TodayPage() {
  return <TodayView />;
}
