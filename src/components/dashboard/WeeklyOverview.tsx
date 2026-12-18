"use client";

import React, { useMemo } from "react";
import { Check, TrendingUp } from "lucide-react";
import type { WeightUnit, WorkoutSession } from "@/types";
import { getStartOfISOWeek, toDateKey } from "@/lib/streaks";
import { formatVolume } from "@/lib/format";

interface WeeklyOverviewProps {
  workouts: WorkoutSession[];
  unit: WeightUnit;
}

const LABELS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

export function WeeklyOverview({ workouts, unit }: WeeklyOverviewProps) {
  const { days, weekVolume, weekSets } = useMemo(() => {
    const today = new Date();
    const todayKey = toDateKey(today);
    const weekStart = getStartOfISOWeek(today);

    const dayVolumeMap = new Map<string, number>();
    let totalVol = 0;
    let totalSets = 0;

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    for (const w of workouts) {
      const d = new Date(w.completedAt);
      if (d >= weekStart && d < weekEnd) {
        const key = toDateKey(d);
        dayVolumeMap.set(key, (dayVolumeMap.get(key) ?? 0) + (w.totalVolume || 0));
        totalVol += w.totalVolume || 0;
        totalSets += w.totalSets || 0;
      }
    }

    const list = LABELS.map((label, idx) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + idx);
      const key = toDateKey(d);
      const vol = dayVolumeMap.get(key) ?? 0;
      return {
        label,
        dateKey: key,
        done: vol > 0,
        volume: vol,
        isToday: key === todayKey,
      };
    });

    return { days: list, weekVolume: totalVol, weekSets: totalSets };
  }, [workouts]);

  return (
    <section className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-text-primary">Diese Woche</h2>
          <p className="text-xs text-text-muted">Montag bis Sonntag im Überblick</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-accent">
          <TrendingUp className="h-3.5 w-3.5" />
          {formatVolume(weekVolume, unit)}
        </div>
      </div>

      {/* 7-Day Visual Pills */}
      <div className="my-5 grid grid-cols-7 gap-2">
        {days.map((day) => (
          <div key={day.dateKey} className="flex flex-col items-center gap-1.5">
            <div
              className={`flex h-11 w-full max-w-[44px] items-center justify-center rounded-2xl border text-xs font-bold transition ${
                day.done
                  ? "border-accent bg-accent text-accent-foreground shadow-sm"
                  : day.isToday
                    ? "border-accent/60 bg-accent-soft text-accent"
                    : "border-border bg-surface-elevated/60 text-text-muted"
              }`}
            >
              {day.done ? <Check className="h-4 w-4" /> : "–"}
            </div>
            <span
              className={`text-[11px] font-semibold ${
                day.isToday ? "text-accent" : "text-text-muted"
              }`}
            >
              {day.label}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border/70 pt-3.5 text-xs text-text-secondary">
        <span>
          Absolvierte Sätze: <strong className="text-text-primary">{weekSets}</strong>
        </span>
        <span>
          Aktive Tage:{" "}
          <strong className="text-text-primary">{days.filter((d) => d.done).length} / 7</strong>
        </span>
      </div>
    </section>
  );
}
