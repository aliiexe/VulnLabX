"use client";

import { createContext, useCallback, useContext, useState } from "react";

export type ToastType = "success" | "warning" | "error";

export type ToastItem = {
  id: string;
  type: ToastType;
  message: string;
};

type ToastContextValue = {
  toasts: ToastItem[];
  addToast: (type: ToastType, message: string) => void;
  removeToast: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION_MS = 5000;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => removeToast(id), TOAST_DURATION_MS);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
}

function ToastContainer() {
  const context = useContext(ToastContext);
  if (!context) return null;
  const { toasts, removeToast } = context;

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 top-4 z-[100] flex flex-col gap-2"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex min-w-[280px] max-w-[420px] items-start gap-3 rounded-lg border px-4 py-3 shadow-lg backdrop-blur-sm animate-fade-in-up"
          role="alert"
          data-type={toast.type}
          style={{
            borderColor:
              toast.type === "success"
                ? "rgba(24, 180, 163, 0.4)"
                : toast.type === "warning"
                  ? "rgba(245, 158, 11, 0.4)"
                  : "rgba(244, 63, 94, 0.4)",
            backgroundColor:
              toast.type === "success"
                ? "rgba(24, 180, 163, 0.15)"
                : toast.type === "warning"
                  ? "rgba(245, 158, 11, 0.15)"
                  : "rgba(244, 63, 94, 0.15)",
          }}
        >
          <span
            className="mt-0.5 shrink-0 rounded-full p-1"
            style={{
              backgroundColor:
                toast.type === "success"
                  ? "rgba(24, 180, 163, 0.3)"
                  : toast.type === "warning"
                    ? "rgba(245, 158, 11, 0.3)"
                    : "rgba(244, 63, 94, 0.3)",
            }}
            aria-hidden
          >
            {toast.type === "success" && (
              <svg className="h-4 w-4 text-secondary-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {toast.type === "warning" && (
              <svg className="h-4 w-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            )}
            {toast.type === "error" && (
              <svg className="h-4 w-4 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </span>
          <p
            className={`flex-1 text-sm font-medium ${
              toast.type === "success"
                ? "text-secondary-accent"
                : toast.type === "warning"
                  ? "text-amber-400"
                  : "text-rose-400"
            }`}
          >
            {toast.message}
          </p>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            className="shrink-0 rounded p-1 opacity-70 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-white/30"
            aria-label="Dismiss"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      success: () => {},
      warning: () => {},
      error: () => {},
    };
  }
  return {
    success: (message: string) => context.addToast("success", message),
    warning: (message: string) => context.addToast("warning", message),
    error: (message: string) => context.addToast("error", message),
  };
}
