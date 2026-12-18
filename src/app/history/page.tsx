"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  ExternalLink,
  Play,
  Sparkles,
  StickyNote,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { ExerciseProgressChart } from "@/components/history/ExerciseProgressChart";
import {
  MUSCLE_GROUP_LABELS,
  formatDuration,
  formatFullDate,
  formatVolume,
} from "@/lib/format";
import { toDateKey } from "@/lib/streaks";

const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

export default function HistoryPage() {
  const {
    workouts,
    user,
    stravaStatus,
    deleteWorkoutSession,
    publishWorkoutToStrava,
    loadDemoData,
  } = useApp();
  const unit = user?.weightUnit ?? "kg";
  const [postingStravaId, setPostingStravaId] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<"calendar" | "charts">("calendar");
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const workoutsByDay = useMemo(() => {
    const map = new Map<string, typeof workouts>();
    for (const w of workouts) {
      const key = toDateKey(new Date(w.completedAt));
      const list = map.get(key) ?? [];
      list.push(w);
      map.set(key, list);
    }
    return map;
  }, [workouts]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ dateKey: string; day: number } | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        dateKey: toDateKey(new Date(year, month, d)),
        day: d,
      });
    }
    return cells;
  }, [viewMonth]);

  const displayedWorkouts = useMemo(() => {
    const sorted = [...workouts].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    if (!selectedDay) return sorted;
    return sorted.filter((w) => toDateKey(new Date(w.completedAt)) === selectedDay);
  }, [selectedDay, workouts]);

  const monthLabel = viewMonth.toLocaleDateString("de-DE", {
    month: "long",
    year: "numeric",
  });

  const todayKey = toDateKey(new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Verlauf & Kalender</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Alle abgeschlossenen Workouts, Trainingsvolumen und persönliche Rekorde im Überblick.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/settings?tab=data"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-text-primary transition hover:border-accent"
          >
            <Upload className="h-4 w-4 text-accent" /> CSV importieren
          </Link>
          <Link
            href="/workout"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-accent-foreground transition hover:bg-accent-strong"
          >
            <Play className="h-4 w-4" /> Neues Workout
          </Link>
        </div>
      </div>

      {/* View Mode Switcher */}
      <div className="flex gap-1.5 rounded-2xl border border-border bg-surface p-1.5">
        <button
          type="button"
          onClick={() => setViewMode("calendar")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
            viewMode === "calendar"
              ? "bg-accent text-accent-foreground shadow-sm"
              : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
          }`}
        >
          <CalendarDays className="h-4 w-4" /> Kalender & Verlauf
        </button>
        <button
          type="button"
          onClick={() => setViewMode("charts")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
            viewMode === "charts"
              ? "bg-accent text-accent-foreground shadow-sm"
              : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
          }`}
        >
          <TrendingUp className="h-4 w-4" /> Fortschritts-Charts & 1RM
        </button>
      </div>

      {viewMode === "charts" ? (
        <ExerciseProgressChart workouts={workouts} unit={unit} />
      ) : (
        <>
      {/* Calendar Card */}
      <section className="rounded-3xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-accent" />
            <h2 className="text-base font-bold capitalize text-text-primary">{monthLabel}</h2>
          </div>
          <div className="flex items-center gap-1.5">
            {selectedDay && (
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                className="mr-2 rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent"
              >
                Alle Tage zeigen
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
              }
              className="rounded-xl border border-border bg-surface-elevated p-2 text-text-secondary hover:text-text-primary"
              aria-label="Vorheriger Monat"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
              }
              className="rounded-xl border border-border bg-surface-elevated p-2 text-text-secondary hover:text-text-primary"
              aria-label="Nächster Monat"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-text-muted">
          {WEEKDAYS.map((wd) => (
            <div key={wd} className="py-1">
              {wd}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {calendarDays.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} />;
            const count = workoutsByDay.get(cell.dateKey)?.length ?? 0;
            const isSelected = selectedDay === cell.dateKey;
            const isToday = cell.dateKey === todayKey;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() =>
                  setSelectedDay((prev) => (prev === cell.dateKey ? null : cell.dateKey))
                }
                className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-xs font-semibold transition ${
                  isSelected
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : count > 0
                      ? "border border-accent/40 bg-accent-soft text-text-primary hover:border-accent"
                      : isToday
                        ? "border border-text-muted bg-surface-elevated text-text-primary"
                        : "bg-surface-elevated/40 text-text-secondary hover:bg-surface-hover"
                }`}
              >
                <span>{cell.day}</span>
                {count > 0 && (
                  <span
                    className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-accent-foreground" : "bg-accent"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Workout List */}
      {displayedWorkouts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
          <Dumbbell className="mx-auto h-10 w-10 text-text-muted" />
          <p className="mt-3 text-base font-bold text-text-primary">
            {selectedDay
              ? "An diesem Tag wurde kein Workout geloggt"
              : "Noch keine Workouts im Verlauf"}
          </p>
          <p className="mt-1 text-sm text-text-secondary">
            {selectedDay
              ? "Wähle einen markierten Tag im Kalender oder zeige alle Workouts."
              : "Starte dein erstes Training oder lade Beispiel-Daten, um Charts & Streaks zu testen."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/workout"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground"
            >
              <Play className="h-4 w-4" /> Erstes Workout starten
            </Link>
            {!selectedDay && (
              <button
                type="button"
                onClick={loadDemoData}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2.5 text-sm font-semibold text-text-primary hover:border-accent"
              >
                <Sparkles className="h-4 w-4 text-accent" /> Demo-Daten laden
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedWorkouts.map((session) => {
            const hasPR = session.exercises.some((ex) => ex.sets.some((s) => s.isPR));
            return (
              <article
                key={session.id}
                className="rounded-3xl border border-border bg-surface p-5 transition hover:border-accent/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-text-primary sm:text-lg">
                        {session.title}
                      </h3>
                      {hasPR && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-warning/20 px-2.5 py-0.5 text-[11px] font-bold text-warning">
                          <Trophy className="h-3 w-3" /> PR
                        </span>
                      )}
                      {session.stravaActivityId ? (
                        <a
                          href={`https://www.strava.com/activities/${session.stravaActivityId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#fc4c02]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#fc4c02] hover:bg-[#fc4c02]/25"
                        >
                          Auf Strava <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        stravaStatus.connected && (
                          <button
                            type="button"
                            disabled={postingStravaId === session.id}
                            onClick={async () => {
                              setPostingStravaId(session.id);
                              await publishWorkoutToStrava(session);
                              setPostingStravaId(null);
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-[#fc4c02]/35 bg-[#fc4c02]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#fc4c02] transition hover:bg-[#fc4c02] hover:text-white disabled:opacity-50"
                          >
                            {postingStravaId === session.id ? "Lädt..." : "Auf Strava posten"}
                          </button>
                        )
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {formatFullDate(session.completedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-3 text-xs font-semibold text-text-secondary">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-accent" />
                        {formatDuration(session.durationSeconds)}
                      </span>
                      <span>{session.totalSets} Sätze</span>
                      <span className="text-accent">
                        {formatVolume(session.totalVolume, unit)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Dieses Workout dauerhaft löschen?")) {
                          void deleteWorkoutSession(session.id);
                        }
                      }}
                      className="rounded-lg p-1.5 text-text-muted hover:bg-danger/10 hover:text-danger"
                      title="Workout löschen"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {session.notes && (
                  <p className="mt-3 rounded-xl bg-surface-elevated/70 px-3 py-2 text-xs text-text-secondary">
                    {session.notes}
                  </p>
                )}

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {session.exercises.map((ex) => (
                    <div
                      key={ex.id}
                      className="rounded-2xl border border-border/70 bg-surface-elevated/50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-text-primary">
                          {ex.exerciseName}
                        </p>
                        <span className="text-[11px] text-text-muted">
                          {MUSCLE_GROUP_LABELS[ex.muscleGroup]}
                        </span>
                      </div>
                      {ex.notes && (
                        <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-text-secondary">
                          <StickyNote className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                          <span>{ex.notes}</span>
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {ex.sets.map((s, i) => {
                          const typeTag =
                            s.setType === "warmup"
                              ? "W"
                              : s.setType === "superset"
                                ? "S"
                                : s.setType === "dropset"
                                  ? "D"
                                  : s.setType === "failure"
                                    ? "F"
                                    : `${i + 1}.`;
                          const hasDistance = Boolean(s.distance && s.distance > 0);
                          const hasDuration = Boolean(s.durationSeconds && s.durationSeconds > 0);
                          const hasStrength = s.weight > 0 || s.reps > 0;
                          const parts: string[] = [];
                          if (hasStrength) {
                            parts.push(s.weight > 0 ? `${s.weight}${unit} × ${s.reps}` : `${s.reps} Wdh.`);
                          }
                          if (hasDistance) {
                            parts.push(`${s.distance} km`);
                          }
                          if (hasDuration) {
                            parts.push(formatDuration(s.durationSeconds!));
                          }
                          const label = parts.length > 0 ? parts.join(" · ") : "0";
                          return (
                            <span
                              key={s.id}
                              className={`rounded-lg px-2 py-0.5 text-xs font-medium tabular-nums ${
                                s.isPR
                                  ? "bg-warning/20 font-bold text-warning"
                                  : s.setType === "warmup"
                                    ? "bg-warning/15 text-warning"
                                    : s.setType === "superset"
                                      ? "bg-accent-secondary/15 text-accent-secondary"
                                      : s.setType === "dropset"
                                        ? "bg-purple-500/15 text-purple-400"
                                        : s.setType === "failure"
                                          ? "bg-danger/15 text-danger"
                                          : "bg-surface text-text-secondary"
                              }`}
                            >
                              {typeTag} {label}
                              {s.rpe ? ` (RPE ${s.rpe})` : ""}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
        </>
      )}
    </div>
  );
}
