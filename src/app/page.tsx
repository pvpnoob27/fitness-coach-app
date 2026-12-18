"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Dumbbell,
  Play,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import {
  GOAL_LABELS,
  formatDuration,
  formatShortDate,
  formatVolume,
} from "@/lib/format";
import { StreakCard } from "@/components/dashboard/StreakCard";
import { WeeklyOverview } from "@/components/dashboard/WeeklyOverview";
import { ActivityHeatmap } from "@/components/dashboard/ActivityHeatmap";

export default function DashboardPage() {
  const { user, workouts, exercises, plans, activeDraft, streakStats, loadDemoData } = useApp();
  const unit = user?.weightUnit ?? "kg";

  const recentWorkouts = workouts.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Hero Greeting & Quick Start */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
            <Target className="h-3.5 w-3.5" />
            Ziel: {GOAL_LABELS[user?.goal ?? "muskelaufbau"]}
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-text-primary sm:text-3xl">
            Hey {user?.displayName ?? "Athlet"}, bereit fürs Training?
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {streakStats.weeklyGoalMet
              ? "Stark! Du hast dein Wochenziel bereits erreicht — jeder Bonus-Tag zählt doppelt."
              : `Noch ${Math.max(
                  0,
                  streakStats.weeklyGoal - streakStats.workoutsThisWeek
                )} Workout${
                  streakStats.weeklyGoal - streakStats.workoutsThisWeek === 1 ? "" : "s"
                } bis zu deinem Wochenziel.`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/workout"
            className="inline-flex items-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-bold text-accent-foreground shadow-md transition hover:bg-accent-strong"
          >
            <Play className="h-4 w-4" />
            {activeDraft ? "Workout fortsetzen" : "Workout starten"}
          </Link>
          <Link
            href="/exercises"
            className="inline-flex items-center gap-2 rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-sm font-semibold text-text-primary transition hover:border-accent"
          >
            <BookOpen className="h-4 w-4 text-accent" />
            {exercises.length} Übungen
          </Link>
        </div>
      </section>

      {/* Streak + Weekly Overview Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <StreakCard stats={streakStats} />
        <WeeklyOverview workouts={workouts} unit={unit} />
      </div>

      {/* GitHub-Style Activity Heatmap */}
      <ActivityHeatmap workouts={workouts} unit={unit} />

      {/* Recent Activities & Quick Plans */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent Activities */}
        <section className="rounded-3xl border border-border bg-surface p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-text-primary">Letzte Aktivitäten</h2>
            <Link
              href="/history"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              Alle ansehen <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentWorkouts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface-elevated/40 p-7 text-center">
              <Dumbbell className="mx-auto h-9 w-9 text-text-muted" />
              <p className="mt-2.5 text-sm font-bold text-text-primary">
                Noch keine Workouts geloggt
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Starte direkt dein erstes Training oder lade Beispiel-Workouts, um die Heatmap &
                Streak-Logik sofort in Aktion zu sehen.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Link
                  href="/workout"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-foreground"
                >
                  <Play className="h-3.5 w-3.5" /> Erstes Workout starten
                </Link>
                <button
                  type="button"
                  onClick={loadDemoData}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text-primary hover:border-accent"
                >
                  <Sparkles className="h-3.5 w-3.5 text-accent" /> Demo-Daten laden
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentWorkouts.map((w) => {
                const hasPR = w.exercises.some((ex) => ex.sets.some((s) => s.isPR));
                return (
                  <Link
                    key={w.id}
                    href="/history"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-surface-elevated/50 p-3.5 transition hover:border-accent/50 hover:bg-surface-hover"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-bold text-text-primary">{w.title}</p>
                        {hasPR && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-warning/20 px-2 py-0.5 text-[10px] font-bold text-warning">
                            <Trophy className="h-2.5 w-2.5" /> PR
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {formatShortDate(w.completedAt)} · {w.exercises.length} Übungen ·{" "}
                        {w.totalSets} Sätze
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold text-accent">
                        {formatVolume(w.totalVolume, unit)}
                      </p>
                      <p className="flex items-center justify-end gap-1 text-[11px] text-text-muted">
                        <Clock className="h-3 w-3" /> {formatDuration(w.durationSeconds)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Quick-Start Plans */}
        <section className="rounded-3xl border border-border bg-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-text-primary">Trainingspläne</h2>
            <Link
              href="/workout"
              className="text-xs font-semibold text-accent hover:underline"
            >
              Alle
            </Link>
          </div>
          <div className="space-y-2.5">
            {plans.slice(0, 4).map((plan) => (
              <Link
                key={plan.id}
                href="/workout"
                className="block rounded-2xl border border-border/70 bg-surface-elevated/50 p-3 transition hover:border-accent/60 hover:bg-surface-hover"
              >
                <p className="line-clamp-1 text-sm font-bold text-text-primary">{plan.name}</p>
                <p className="mt-0.5 text-xs text-text-muted">
                  {plan.exerciseIds.length} Übungen · ca. {plan.estimatedMinutes} Min.
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
