import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = {
  title: { default: "Staff dashboard", template: "%s · The Coffee Lab dashboard" },
  description: "Staff dashboard for The Coffee Lab, Astoria: publish offers, manage bookings and tables, edit the menu and read the numbers.",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
