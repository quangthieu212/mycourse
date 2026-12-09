import type { Metadata } from "next";
import { SettingsView } from "@/components/SettingsView";
import { getTotalDays } from "@/lib/roadmap";

export const metadata: Metadata = { title: "Cài đặt" };

export default function SettingsPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Cài đặt</h1>
      <SettingsView totalDays={getTotalDays()} />
    </>
  );
}
