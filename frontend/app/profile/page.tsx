import { ProfileClient } from "@/components/ProfileClient";

export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary sm:text-3xl">Profile</h1>
        <p className="mt-1 text-sm text-text-secondary">Account and settings</p>
      </header>
      <ProfileClient />
    </div>
  );
}
