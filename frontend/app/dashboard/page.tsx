import { DashboardClient } from "@/components/DashboardClient";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-text-secondary">Your progress and stats</p>
      </header>
      <DashboardClient />
    </div>
  );
}
