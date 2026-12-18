"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import type { Exercise, MuscleGroup } from "@/types";
import { EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS } from "@/lib/format";
import { AnatomySvg } from "@/components/exercises/AnatomySvg";

interface ExercisePickerModalProps {
  open: boolean;
  exercises: Exercise[];
  onSelect: (exercise: Exercise) => void;
  onClose: () => void;
}

const MUSCLES = Object.keys(MUSCLE_GROUP_LABELS) as MuscleGroup[];

export function ExercisePickerModal({
  open,
  exercises,
  onSelect,
  onClose,
}: ExercisePickerModalProps) {
  const [query, setQuery] = useState("");
  const [muscle, setMuscle] = useState<MuscleGroup | "alle">("alle");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscle !== "alle" && ex.muscleGroup !== muscle) return false;
      if (q && !ex.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [exercises, muscle, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-3xl border border-border bg-surface p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-text-primary">Übung hinzufügen</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-text-muted hover:bg-surface-hover hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative mb-3">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Übung suchen..."
            className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-4 pl-10 text-sm text-text-primary outline-none focus:border-accent"
          />
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setMuscle("alle")}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              muscle === "alle"
                ? "bg-accent text-accent-foreground"
                : "bg-surface-elevated text-text-secondary"
            }`}
          >
            Alle
          </button>
          {MUSCLES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMuscle(m)}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                muscle === m
                  ? "bg-accent text-accent-foreground"
                  : "bg-surface-elevated text-text-secondary"
              }`}
            >
              {MUSCLE_GROUP_LABELS[m]}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {filtered.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                onSelect(ex);
                onClose();
              }}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-surface-elevated/60 p-3 text-left transition hover:border-accent hover:bg-surface-hover"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-xl bg-surface p-1">
                  <AnatomySvg primary={ex.muscleGroup} secondary={ex.secondaryMuscles} className="h-10" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">{ex.name}</p>
                  <p className="text-xs text-text-muted">
                    {MUSCLE_GROUP_LABELS[ex.muscleGroup]} · {EQUIPMENT_LABELS[ex.equipment]}
                  </p>
                </div>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Plus className="h-4 w-4" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
