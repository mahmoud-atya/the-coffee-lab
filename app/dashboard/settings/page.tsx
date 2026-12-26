import type { Metadata } from "next";
import { SettingsAdmin } from "@/components/dashboard/settings-admin";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <SettingsAdmin />;
}
