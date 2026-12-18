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
    <section className="relative overflow-hidden rounded-3xl border border-accent/35 bg-gradient-to-br from-accent-soft via-surface to-surface p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground shadow-lg">
            <Flame className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-wider text-accent uppercase">{unitLabel}</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-tight tabular-nums text-text-primary">
                {stats.currentStreak}
              </span>
              <span className="text-sm font-semibold text-text-secondary">
                {stats.mode === "weekly"
                  ? stats.currentStreak === 1
                    ? "Woche in Folge"
                    : "Wochen in Folge"
                  : stats.currentStreak === 1
                    ? "Tag in Folge"
                    : "Tage in Folge"}
              </span>
            </div>
          </div>
        </div>

        <Link
          href="/settings"
          title="Streak-Ziel in den Einstellungen anpassen"
          className="rounded-xl border border-border bg-surface/80 p-2 text-text-muted transition hover:border-accent hover:text-text-primary"
        >
          <Settings2 className="h-4 w-4" />
        </Link>
      </div>

      {/* Weekly Goal Progress */}
      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-text-secondary">
            Wochenziel ({stats.workoutsThisWeek} / {stats.weeklyGoal} Workouts)
          </span>
          <span className="font-bold text-accent">
            {stats.weeklyGoalMet ? "Ziel erreicht!" : `${pct}%`}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated">
          <div
            className="h-full rounded-full bg-accent transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Footer Meta */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3.5 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Award className="h-4 w-4 text-accent-secondary" />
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
