"use client";

import { useUser, useClerk } from "@clerk/nextjs";
import { useState, useEffect } from "react";

const STORAGE_KEY = "vulnlabx-onboarding-seen";

export function OnboardingModal() {
  const { isSignedIn } = useUser();
  const { loaded } = useClerk();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loaded || !isSignedIn) return;
    const seen = typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY);
    if (!seen) setOpen(true);
  }, [loaded, isSignedIn]);

  const dismiss = () => {
    if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, "true");
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="card-elevated max-w-lg space-y-4 border-accent/30">
        <h2 className="text-lg font-medium text-text-primary">Lab environment notice</h2>
        <p className="text-sm text-text-secondary">
          This platform is for <strong>controlled, local use only</strong>. It contains
          intentionally vulnerable code for training on the OWASP Top 10 and common web
          vulnerabilities. Do not deploy these pages to any public or production
          environment. Use containerization and an isolated network while testing.
        </p>
        <button type="button" onClick={dismiss} className="btn-primary">
          I understand
        </button>
      </div>
    </div>
  );
}
