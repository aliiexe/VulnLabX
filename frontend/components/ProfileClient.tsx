"use client";

import { useUser, useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { PageSection } from "./PageSection";
import { IconUser, IconChart } from "./Icons";
import { useToast } from "./Toast";
import type { Progress } from "@/lib/api";

export function ProfileClient() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const toast = useToast();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName ?? "");
      setLastName(user.lastName ?? "");
    }
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = await getToken();
      const res = await fetch("/api/v1/progress", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (cancelled || !res.ok) return;
      setProgress(await res.json());
    })();
    return () => { cancelled = true; };
  }, [getToken]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || saving) return;
    setSaving(true);
    try {
      await user.update({ firstName: firstName.trim() || undefined, lastName: lastName.trim() || undefined });
      toast.success("Profile updated.");
      setEditing(false);
    } catch {
      toast.error("Could not update profile. Try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="space-y-10">
        <div className="card h-32 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <PageSection title="Account" subtitle="Your profile" icon={<IconUser />} animate>
        <div className="card">
          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="profile-firstName" className="block text-sm font-medium text-text-secondary">
                  First name
                </label>
                <input
                  id="profile-firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="input-appearance mt-1.5"
                  placeholder="First name"
                />
              </div>
              <div>
                <label htmlFor="profile-lastName" className="block text-sm font-medium text-text-secondary">
                  Last name
                </label>
                <input
                  id="profile-lastName"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="input-appearance mt-1.5"
                  placeholder="Last name"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Saving…" : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setFirstName(user?.firstName ?? "");
                    setLastName(user?.lastName ?? "");
                  }}
                  disabled={saving}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="text-sm font-medium text-text-secondary">Email</p>
              <p className="mt-1 text-text-primary">{user?.primaryEmailAddress?.emailAddress ?? "—"}</p>
              <p className="mt-4 text-sm font-medium text-text-secondary">Display name</p>
              <p className="mt-1 text-text-primary">
                {user?.firstName || user?.lastName
                  ? [user?.firstName, user?.lastName].filter(Boolean).join(" ")
                  : user?.username ?? "—"}
              </p>
              <button type="button" onClick={() => setEditing(true)} className="btn-secondary mt-4">
                Update profile
              </button>
              <p className="mt-3 text-xs text-text-secondary">
                To change email or password, use your account management in the sidebar (Account / UserButton).
              </p>
            </>
          )}
        </div>
      </PageSection>
      {progress && (
        <PageSection title="Progress" subtitle="Stats from labs" icon={<IconChart />} animate>
          <div className="card">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm font-medium text-text-secondary">Completed</p>
                <p className="mt-1 text-xl font-semibold text-text-primary">
                  {progress.stats.completed} / {progress.stats.totalChallenges}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-text-secondary">Total points</p>
                <p className="mt-1 text-xl font-semibold text-accent">{progress.stats.totalPoints}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-text-secondary">Attempts</p>
                <p className="mt-1 text-xl font-semibold text-text-primary">{progress.stats.attemptsCount}</p>
              </div>
            </div>
          </div>
        </PageSection>
      )}
    </div>
  );
}
