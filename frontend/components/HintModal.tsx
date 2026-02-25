"use client";

import { useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  hint: string | null;
  hintIndex: number;
  maxHints: number;
};

export function HintModal({ open, onClose, hint, hintIndex, maxHints }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="card-elevated max-w-md space-y-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-medium text-text-primary">Hint {hintIndex} of {maxHints}</h3>
        <p className="text-xs text-accent">Using hints reduces your maximum points.</p>
        <p className="text-sm text-text-secondary">{hint ?? "No hint available."}</p>
        <button type="button" onClick={onClose} className="btn-primary">
          Close
        </button>
      </div>
    </div>
  );
}
