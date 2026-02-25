import { AcademyClient } from "@/components/AcademyClient";

export default function AcademyPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary sm:text-3xl">Academy</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Documentation for each vulnerability. Defensive learning only.
        </p>
      </header>
      <AcademyClient />
    </div>
  );
}
