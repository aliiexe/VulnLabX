"use client";

import { useState } from "react";
import { useToast } from "./Toast";

type Props = {
  onSubmit: (flag: string) => Promise<{ success: boolean; message?: string; pointsEarned?: number }>;
  disabled?: boolean;
};

export function FlagInput({ onSubmit, disabled }: Props) {
  const toast = useToast();
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || loading || disabled) return;
    setLoading(true);
    try {
      const res = await onSubmit(value.trim());
      if (res.success) {
        setValue("");
        toast.success(res.pointsEarned != null ? `Correct! +${res.pointsEarned} pts` : "Correct!");
      } else {
        toast.error(res.message ?? "Incorrect");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="FLAG{...}"
        className="input-appearance flex-1"
        disabled={disabled || loading}
      />
      <button type="submit" disabled={disabled || loading || !value.trim()} className="btn-primary">
        {loading ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}
