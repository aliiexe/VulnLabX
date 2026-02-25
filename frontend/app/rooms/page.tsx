import { RoomsClient } from "@/components/RoomsClient";

export default function RoomsPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary sm:text-3xl">Labs</h1>
        <p className="mt-1 text-sm text-text-secondary">Choose a challenge by vulnerability and difficulty</p>
      </header>
      <RoomsClient />
    </div>
  );
}
