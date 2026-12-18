"use client";

import React from "react";
import Link from "next/link";
import { Award, Flame, Settings2 } from "lucide-react";
import type { StreakStats } from "@/types";

interface StreakCardProps {
  stats: StreakStats;
}

export function StreakCard({ stats }: StreakCardProps) {
  const pct = Math.min(100, Math.round((stats.workoutsThisWeek / stats.weeklyGoal) * 100));
  const unitLabel = stats.mode === "weekly" ? "Wochen-Streak" : "Tage-Streak";

  return (
    <section className="studio-card relative overflow-hidden rounded-[28px] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-text-muted">{unitLabel}</p>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="text-4xl font-extrabold tracking-tight tabular-nums text-text-primary">
              {stats.currentStreak}
            </span>
            <span className="text-sm font-semibold text-text-secondary">
              {stats.mode === "weekly"
                ? stats.currentStreak === 1
                  ? "Woche"
                  : "Wochen"
                : stats.currentStreak === 1
                  ? "Tag"
                  : "Tage"}
            </span>
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: stats.weeklyGoalMet
                  ? "rgba(123, 226, 92, 0.22)"
                  : "rgba(242, 123, 109, 0.18)",
                color: stats.weeklyGoalMet ? "#3ca828" : "#d95b4e",
              }}
            >
              {stats.weeklyGoalMet ? "Ziel erreicht" : `${pct}%`}
            </span>
          </div>
        </div>

        <Link
          href="/settings?tab=training"
          title="Streak-Ziel in den Einstellungen anpassen"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-elevated text-text-secondary transition hover:border-accent hover:text-text-primary"
        >
          <Settings2 className="h-4 w-4" />
        </Link>
      </div>

      {/* Signature Thick Coral -> Amber -> Lime Pill Progress Bar (from reference) */}
      <div className="mt-5">
        <div className="relative flex h-11 w-full items-center overflow-hidden rounded-full bg-surface-elevated p-1">
          <div
            className="bg-brand-gradient flex h-full min-w-[3.25rem] items-center justify-between rounded-full px-3.5 transition-all duration-500"
            style={{ width: `${Math.max(pct, 18)}%` }}
          >
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#14181f]">
              <Flame className="h-3.5 w-3.5" />
              Wochenziel
            </span>
          </div>
          <span className="ml-auto pr-3.5 text-xs font-bold tabular-nums text-text-primary">
            {stats.workoutsThisWeek} / {stats.weeklyGoal}
          </span>
        </div>
      </div>

      {/* Footer Meta */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Award className="h-4 w-4 text-[#e5a93c]" />
          Rekord:{" "}
          <strong className="text-text-primary">
            {stats.longestStreak} {stats.mode === "weekly" ? "Wochen" : "Tage"}
          </strong>
        </span>
        <span className="text-text-muted">
          {stats.mode === "weekly"
            ? "Ruhetage schützen deine Streak"
            : "Tägliches Training zählt"}
        </span>
      </div>
    </section>
  );
}
