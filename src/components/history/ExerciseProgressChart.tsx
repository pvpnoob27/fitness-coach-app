"use client";

import React, { useMemo, useState } from "react";
import { Award, Calendar, Dumbbell, TrendingDown, TrendingUp } from "lucide-react";
import type { WeightUnit, WorkoutSession } from "@/types";
import { MUSCLE_GROUP_LABELS, formatDuration, formatShortDate } from "@/lib/format";

type StrengthMetric = "e1rm" | "maxWeight" | "volume";
type CardioMetric = "distance" | "duration";

interface DataPoint {
  dateIso: string;
  dateLabel: string;
  e1rm: number;
  maxWeight: number;
  volume: number;
  distance: number;
  durationMinutes: number;
  bestSetLabel: string;
  setsCount: number;
  note?: string;
}

interface ExerciseOption {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: WorkoutSession["exercises"][number]["muscleGroup"];
  count: number;
  isCardio: boolean;
}

function estimate1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + Math.min(reps, 30) / 30) * 10) / 10;
}

interface ExerciseProgressChartProps {
  workouts: WorkoutSession[];
  unit: WeightUnit;
}

export function ExerciseProgressChart({ workouts, unit }: ExerciseProgressChartProps) {
  const exerciseOptions = useMemo<ExerciseOption[]>(() => {
    const map = new Map<
      string,
      {
        exerciseId: string;
        exerciseName: string;
        muscleGroup: WorkoutSession["exercises"][number]["muscleGroup"];
        count: number;
        cardioHits: number;
      }
    >();

    for (const w of workouts) {
      for (const ex of w.exercises) {
        const completed = ex.sets.filter((s) => s.completed);
        if (completed.length === 0) continue;
        const hasStrength = completed.some((s) => s.weight > 0);
        const hasCardio =
          ex.muscleGroup === "cardio" ||
          (!hasStrength &&
            completed.some((s) => (s.distance ?? 0) > 0 || (s.durationSeconds ?? 0) > 0));

        const existing = map.get(ex.exerciseId);
        if (existing) {
          existing.count += 1;
          if (hasCardio) existing.cardioHits += 1;
        } else {
          map.set(ex.exerciseId, {
            exerciseId: ex.exerciseId,
            exerciseName: ex.exerciseName,
            muscleGroup: ex.muscleGroup,
            count: 1,
            cardioHits: hasCardio ? 1 : 0,
          });
        }
      }
    }

    return Array.from(map.values())
      .map((item) => ({
        exerciseId: item.exerciseId,
        exerciseName: item.exerciseName,
        muscleGroup: item.muscleGroup,
        count: item.count,
        isCardio: item.cardioHits > item.count / 2,
      }))
      .sort((a, b) => b.count - a.count);
  }, [workouts]);

  const [selectedId, setSelectedId] = useState<string>("");
  const [strengthMetric, setStrengthMetric] = useState<StrengthMetric>("e1rm");
  const [cardioMetric, setCardioMetric] = useState<CardioMetric>("distance");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeExercise = useMemo(() => {
    if (exerciseOptions.length === 0) return null;
    return exerciseOptions.find((e) => e.exerciseId === selectedId) ?? exerciseOptions[0];
  }, [exerciseOptions, selectedId]);

  const points = useMemo<DataPoint[]>(() => {
    if (!activeExercise) return [];

    const sorted = [...workouts].sort(
      (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
    );

    const list: DataPoint[] = [];
    for (const session of sorted) {
      const ex = session.exercises.find((e) => e.exerciseId === activeExercise.exerciseId);
      if (!ex) continue;
      const completed = ex.sets.filter((s) => s.completed);
      if (completed.length === 0) continue;

      let best1RM = 0;
      let maxWeight = 0;
      let bestRepsForMax = 0;
      let volume = 0;
      let distance = 0;
      let durationSeconds = 0;

      for (const s of completed) {
        const w = Number(s.weight) || 0;
        const r = Number(s.reps) || 0;
        if (w > maxWeight || (w === maxWeight && r > bestRepsForMax)) {
          maxWeight = w;
          bestRepsForMax = r;
        }
        const e1 = estimate1RM(w, r);
        if (e1 > best1RM) best1RM = e1;
        volume += w * r;
        if (s.distance && s.distance > 0) distance += s.distance;
        if (s.durationSeconds && s.durationSeconds > 0) durationSeconds += s.durationSeconds;
      }

      const bestSetLabel =
        maxWeight > 0
          ? `${maxWeight} ${unit} × ${bestRepsForMax}`
          : distance > 0 || durationSeconds > 0
            ? [
                distance > 0 ? `${Math.round(distance * 100) / 100} km` : null,
                durationSeconds > 0 ? formatDuration(durationSeconds) : null,
              ]
                .filter(Boolean)
                .join(" · ")
            : `${bestRepsForMax} Wdh.`;

      list.push({
        dateIso: session.completedAt,
        dateLabel: new Date(session.completedAt).toLocaleDateString("de-DE", {
          day: "2-digit",
          month: "2-digit",
          year: "2-digit",
        }),
        e1rm: Math.round(best1RM * 10) / 10,
        maxWeight: Math.round(maxWeight * 10) / 10,
        volume: Math.round(volume),
        distance: Math.round(distance * 100) / 100,
        durationMinutes: Math.round((durationSeconds / 60) * 10) / 10,
        bestSetLabel,
        setsCount: completed.length,
        note: ex.notes,
      });
    }

    return list;
  }, [activeExercise, unit, workouts]);

  if (exerciseOptions.length === 0 || !activeExercise) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
        <Dumbbell className="mx-auto h-10 w-10 text-text-muted" />
        <p className="mt-3 text-base font-bold text-text-primary">Noch keine Daten für Charts</p>
        <p className="mt-1 text-sm text-text-secondary">
          Logge dein erstes Workout oder importiere deine CSV-Historie, um Kraft- und 1RM-Kurven zu
          sehen.
        </p>
      </div>
    );
  }

  const getValue = (p: DataPoint): number => {
    if (activeExercise.isCardio) {
      return cardioMetric === "distance" ? p.distance : p.durationMinutes;
    }
    if (strengthMetric === "e1rm") return p.e1rm;
    if (strengthMetric === "maxWeight") return p.maxWeight;
    return p.volume;
  };

  const metricUnit = activeExercise.isCardio
    ? cardioMetric === "distance"
      ? "km"
      : "Min"
    : unit;

  const metricLabel = activeExercise.isCardio
    ? cardioMetric === "distance"
      ? "Distanz"
      : "Dauer"
    : strengthMetric === "e1rm"
      ? "Geschätztes 1RM"
      : strengthMetric === "maxWeight"
        ? "Maximalgewicht"
        : "Satz-Volumen";

  const values = points.map(getValue);
  const bestVal = values.length > 0 ? Math.max(...values) : 0;
  const firstVal = values.length > 0 ? values[0] : 0;
  const lastVal = values.length > 0 ? values[values.length - 1] : 0;
  const deltaPct =
    firstVal > 0 && values.length >= 2 ? Math.round(((lastVal - firstVal) / firstVal) * 100) : null;

  // SVG dimensions
  const width = 640;
  const height = 220;
  const padLeft = 48;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minVal = values.length > 0 ? Math.min(...values) : 0;
  const maxVal = values.length > 0 ? Math.max(...values) : 100;
  const yMin = Math.max(0, Math.floor((minVal * 0.9) / 5) * 5);
  const yMax = maxVal === yMin ? yMin + 10 : Math.ceil((maxVal * 1.08) / 5) * 5;
  const ySpan = Math.max(1, yMax - yMin);

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (points.length - 1)) * plotW;
    const val = getValue(p);
    const y = padTop + plotH - ((val - yMin) / ySpan) * plotH;
    return { x, y, val, point: p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : "";

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const val = Math.round((yMin + t * ySpan) * 10) / 10;
    const y = padTop + plotH - t * plotH;
    return { val, y };
  });

  const activeHover =
    hoveredIdx !== null && coords[hoveredIdx]
      ? coords[hoveredIdx]
      : coords.length > 0
        ? coords[coords.length - 1]
        : null;

  return (
    <div className="space-y-5">
      {/* Exercise Selector Card */}
      <section className="rounded-3xl border border-border bg-surface p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-text-primary">Fortschritt & 1RM-Verlauf</h2>
            <p className="text-xs text-text-secondary">
              Wähle eine Übung, um deine Kraftentwicklung über alle Einheiten zu analysieren.
            </p>
          </div>
          <select
            value={activeExercise.exerciseId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setHoveredIdx(null);
            }}
            className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm font-semibold text-text-primary outline-none focus:border-accent sm:w-72"
          >
            {exerciseOptions.map((opt) => (
              <option key={opt.exerciseId} value={opt.exerciseId}>
                {opt.exerciseName} ({opt.count}×)
              </option>
            ))}
          </select>
        </div>

        {/* Top 5 Quick Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {exerciseOptions.slice(0, 6).map((opt) => {
            const selected = opt.exerciseId === activeExercise.exerciseId;
            return (
              <button
                key={opt.exerciseId}
                type="button"
                onClick={() => {
                  setSelectedId(opt.exerciseId);
                  setHoveredIdx(null);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  selected
                    ? "bg-accent text-accent-foreground"
                    : "border border-border bg-surface-elevated text-text-secondary hover:border-accent hover:text-text-primary"
                }`}
              >
                {opt.exerciseName} · {opt.count}×
              </button>
            );
          })}
        </div>

        {/* Metric Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-xs font-semibold text-text-muted">
            {MUSCLE_GROUP_LABELS[activeExercise.muscleGroup]} · {points.length} Einheiten
          </span>
          <div className="flex gap-1 rounded-xl border border-border bg-surface-elevated p-1">
            {activeExercise.isCardio ? (
              <>
                {(
                  [
                    { id: "distance", label: "Distanz (km)" },
                    { id: "duration", label: "Dauer (Min)" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCardioMetric(m.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      cardioMetric === m.id
                        ? "bg-accent text-accent-foreground"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </>
            ) : (
              <>
                {(
                  [
                    { id: "e1rm", label: "1RM (geschätzt)" },
                    { id: "maxWeight", label: "Max-Gewicht" },
                    { id: "volume", label: "Volumen" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setStrengthMetric(m.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      strengthMetric === m.id
                        ? "bg-accent text-accent-foreground"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl border border-border bg-surface-elevated/60 p-3">
            <p className="flex items-center gap-1 text-[11px] text-text-muted">
              <Award className="h-3.5 w-3.5 text-warning" /> Bestwert ({metricLabel})
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-text-primary">
              {bestVal.toLocaleString("de-DE")} {metricUnit}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface-elevated/60 p-3">
            <p className="text-[11px] text-text-muted">Letzte Einheit</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-accent">
              {lastVal.toLocaleString("de-DE")} {metricUnit}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface-elevated/60 p-3">
            <p className="text-[11px] text-text-muted">Entwicklung gesamt</p>
            <p
              className={`mt-1 flex items-center gap-1 text-lg font-bold tabular-nums ${
                deltaPct === null
                  ? "text-text-secondary"
                  : deltaPct >= 0
                    ? "text-accent"
                    : "text-danger"
              }`}
            >
              {deltaPct === null ? (
                "–"
              ) : (
                <>
                  {deltaPct >= 0 ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                  {deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                </>
              )}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface-elevated/60 p-3">
            <p className="flex items-center gap-1 text-[11px] text-text-muted">
              <Calendar className="h-3.5 w-3.5 text-accent" /> Zeitraum
            </p>
            <p className="mt-1 text-xs font-bold text-text-primary">
              {points[0]?.dateLabel} – {points[points.length - 1]?.dateLabel}
            </p>
          </div>
        </div>

        {/* SVG Chart */}
        <div className="mt-5 rounded-2xl border border-border bg-surface-elevated/40 p-3 sm:p-4">
          {activeHover && (
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-text-primary">
                {formatShortDate(activeHover.point.dateIso)}
              </span>
              <span className="text-text-secondary">
                {metricLabel}:{" "}
                <strong className="text-accent">
                  {activeHover.val.toLocaleString("de-DE")} {metricUnit}
                </strong>{" "}
                · Bester Satz: <strong className="text-text-primary">{activeHover.point.bestSetLabel}</strong>
              </span>
            </div>
          )}

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="h-52 w-full min-w-[340px]"
              role="img"
              aria-label={`Fortschritts-Chart für ${activeExercise.exerciseName}`}
            >
              <defs>
                <linearGradient id="progressLineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--accent-coral)" />
                  <stop offset="50%" stopColor="var(--accent-amber)" />
                  <stop offset="100%" stopColor="var(--accent-lime)" />
                </linearGradient>
                <linearGradient id="progressAreaGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--accent-coral)" stopOpacity="0.28" />
                  <stop offset="50%" stopColor="var(--accent-amber)" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="var(--accent-lime)" stopOpacity="0.32" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines */}
              {yTicks.map((tick, i) => (
                <g key={i}>
                  <line
                    x1={padLeft}
                    y1={tick.y}
                    x2={width - padRight}
                    y2={tick.y}
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={tick.y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--text-muted)"
                  >
                    {tick.val}
                  </text>
                </g>
              ))}

              {/* Area Fill */}
              {coords.length > 1 && <path d={areaPath} fill="url(#progressAreaGrad)" />}

              {/* Line */}
              {coords.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="url(#progressLineGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Interactive Points */}
              {coords.map((c, idx) => {
                const isSelected =
                  hoveredIdx === idx || (hoveredIdx === null && idx === coords.length - 1);
                return (
                  <g
                    key={idx}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                    className="cursor-pointer"
                  >
                    <circle cx={c.x} cy={c.y} r="10" fill="transparent" />
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={isSelected ? 5 : coords.length > 30 ? 2.5 : 3.5}
                      fill={isSelected ? "var(--accent)" : "var(--surface)"}
                      stroke="var(--accent)"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}

              {/* X-Axis Labels (start, middle, end) */}
              {coords.length > 0 && (
                <>
                  <text
                    x={coords[0].x}
                    y={height - 8}
                    textAnchor="start"
                    fontSize="10"
                    fill="var(--text-muted)"
                  >
                    {coords[0].point.dateLabel}
                  </text>
                  {coords.length >= 3 && (
                    <text
                      x={coords[Math.floor(coords.length / 2)].x}
                      y={height - 8}
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--text-muted)"
                    >
                      {coords[Math.floor(coords.length / 2)].point.dateLabel}
                    </text>
                  )}
                  {coords.length >= 2 && (
                    <text
                      x={coords[coords.length - 1].x}
                      y={height - 8}
                      textAnchor="end"
                      fontSize="10"
                      fill="var(--text-muted)"
                    >
                      {coords[coords.length - 1].point.dateLabel}
                    </text>
                  )}
                </>
              )}
            </svg>
          </div>
        </div>
      </section>

      {/* Recent Log Entries for Selected Exercise */}
      <section className="rounded-3xl border border-border bg-surface p-5">
        <h3 className="text-sm font-bold text-text-primary">
          Letzte Einheiten — {activeExercise.exerciseName}
        </h3>
        <div className="mt-3 divide-y divide-border/70">
          {[...points]
            .reverse()
            .slice(0, 10)
            .map((p, idx) => (
              <div
                key={`${p.dateIso}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-text-primary">
                    {formatShortDate(p.dateIso)}
                  </span>
                  <span className="ml-2 text-text-muted">{p.setsCount} Sätze</span>
                  {p.note && (
                    <p className="mt-0.5 text-[11px] text-text-secondary">Notiz: {p.note}</p>
                  )}
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="font-semibold text-text-primary">{p.bestSetLabel}</span>
                  {!activeExercise.isCardio && p.e1rm > 0 && (
                    <span className="rounded-lg bg-accent-soft px-2 py-0.5 font-bold text-accent">
                      1RM {p.e1rm} {unit}
                    </span>
                  )}
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
