"use client";

import React, { useMemo, useState } from "react";
import { Calendar } from "lucide-react";
import type { WeightUnit, WorkoutSession } from "@/types";
import { buildActivityHeatmap, type HeatmapCell } from "@/lib/streaks";
import { formatVolume } from "@/lib/format";

interface ActivityHeatmapProps {
  workouts: WorkoutSession[];
  unit: WeightUnit;
}

const HEAT_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "var(--heat-0)",
  1: "var(--heat-1)",
  2: "var(--heat-2)",
  3: "var(--heat-3)",
  4: "var(--heat-4)",
};

const DAY_LABELS = ["Mo", "", "Mi", "", "Fr", "", "So"];

export function ActivityHeatmap({ workouts, unit }: ActivityHeatmapProps) {
  const columns = useMemo(() => buildActivityHeatmap(workouts, 16), [workouts]);
  const [hovered, setHovered] = useState<HeatmapCell | null>(null);

  return (
    <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-accent" />
          <h2 className="text-base font-bold text-text-primary">Aktivitäts-Heatmap (16 Wochen)</h2>
        </div>

        <div className="text-xs text-text-secondary">
          {hovered ? (
            <span>
              <strong className="text-text-primary">
                {hovered.date.toLocaleDateString("de-DE", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </strong>
              :{" "}
              {hovered.count > 0
                ? `${hovered.count} Workout${hovered.count > 1 ? "s" : ""} · ${formatVolume(
                    hovered.volume,
                    unit
                  )}`
                : "Ruhetag"}
            </span>
          ) : (
            <span className="text-text-muted">Feld antippen oder hovern für Details</span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-start gap-2">
          {/* Weekday Axis */}
          <div className="grid grid-rows-7 gap-1.5 pt-0.5 text-[10px] font-semibold text-text-muted">
            {DAY_LABELS.map((label, idx) => (
              <span key={idx} className="flex h-3.5 items-center">
                {label}
              </span>
            ))}
          </div>

          {/* 16 Columns x 7 Rows */}
          <div className="flex gap-1.5">
            {columns.map((col, colIdx) => (
              <div key={colIdx} className="grid grid-rows-7 gap-1.5">
                {col.map((cell) => (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onMouseEnter={() => setHovered(cell)}
                    onFocus={() => setHovered(cell)}
                    onClick={() => setHovered(cell)}
                    aria-label={`${cell.dateKey}: ${cell.count} Workouts`}
                    className="h-3.5 w-3.5 rounded-[4px] transition-transform hover:scale-125 focus:ring-2 focus:ring-accent focus:outline-none sm:h-4 sm:w-4"
                    style={{ backgroundColor: HEAT_COLORS[cell.level] }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-end gap-1.5 text-[11px] text-text-muted">
        <span>Weniger</span>
        {([0, 1, 2, 3, 4] as const).map((lvl) => (
          <span
            key={lvl}
            className="h-3 w-3 rounded-[3px]"
            style={{ backgroundColor: HEAT_COLORS[lvl] }}
          />
        ))}
        <span>Mehr</span>
      </div>
    </section>
  );
}
