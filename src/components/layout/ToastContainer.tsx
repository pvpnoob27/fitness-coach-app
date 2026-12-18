"use client";

import React from "react";
import { CheckCircle2, Flame, Info, Trophy, X } from "lucide-react";
import { useApp } from "@/context/AppProvider";

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 md:bottom-6"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === "pr"
            ? Trophy
            : toast.type === "warning"
              ? Flame
              : toast.type === "info"
                ? Info
                : CheckCircle2;

        return (
          <div
            key={toast.id}
            className="animate-toast pointer-events-auto flex items-start gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-xl"
          >
            <div
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                toast.type === "pr"
                  ? "bg-warning/20 text-warning"
                  : toast.type === "info"
                    ? "bg-accent-secondary/20 text-accent-secondary"
                    : "bg-accent-soft text-accent"
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-text-primary">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-text-secondary">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-text-muted transition hover:bg-surface-hover hover:text-text-primary"
              aria-label="Schließen"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
