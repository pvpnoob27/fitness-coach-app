"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Dumbbell, History, Lightbulb, Play, Trash2, X } from "lucide-react";
import type { Exercise } from "@/types";
import { DIFFICULTY_LABELS, EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS, generateId } from "@/lib/format";
import { getLastExercisePerformance } from "@/lib/streaks";
import { AnatomySvg } from "@/components/exercises/AnatomySvg";
import { useApp } from "@/context/AppProvider";

interface ExerciseDetailModalProps {
  exercise: Exercise | null;
  onClose: () => void;
}

export function ExerciseDetailModal({ exercise, onClose }: ExerciseDetailModalProps) {
  const router = useRouter();
  const { workouts, user, activeDraft, setActiveDraft, deleteCustomExercise, pushToast } = useApp();

  if (!exercise) return null;

  const unit = user?.weightUnit ?? "kg";
  const lastPerf = getLastExercisePerformance(workouts, exercise.id, unit);

  const handleAddToWorkout = () => {
    const newLog = {
      id: generateId("wex"),
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscleGroup: exercise.muscleGroup,
      sets: [
        {
          id: generateId("set"),
          weight: lastPerf?.bestWeight ?? 0,
          reps: lastPerf?.bestReps ?? 10,
          rpe: null,
          completed: false,
        },
        {
          id: generateId("set"),
          weight: lastPerf?.bestWeight ?? 0,
          reps: lastPerf?.bestReps ?? 10,
          rpe: null,
          completed: false,
        },
        {
          id: generateId("set"),
          weight: lastPerf?.bestWeight ?? 0,
          reps: lastPerf?.bestReps ?? 10,
          rpe: null,
          completed: false,
        },
      ],
    };

    if (activeDraft) {
      setActiveDraft({
        ...activeDraft,
        exercises: [...activeDraft.exercises, newLog],
      });
    } else {
      setActiveDraft({
        title: `${MUSCLE_GROUP_LABELS[exercise.muscleGroup]} Workout`,
        startedAt: new Date().toISOString(),
        notes: "",
        exercises: [newLog],
      });
    }

    pushToast({
      title: "Zum Workout hinzugefügt",
      description: exercise.name,
      type: "success",
    });
    onClose();
    router.push("/workout");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-surface p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                {MUSCLE_GROUP_LABELS[exercise.muscleGroup]}
              </span>
              <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                {EQUIPMENT_LABELS[exercise.equipment]}
              </span>
              <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-text-muted">
                {DIFFICULTY_LABELS[exercise.difficulty]}
              </span>
              {exercise.isCustom && (
                <span className="rounded-full bg-accent-secondary/20 px-2.5 py-0.5 text-xs font-semibold text-accent-secondary">
                  Eigene Übung
                </span>
              )}
            </div>
            <h2 className="mt-2 text-xl font-bold text-text-primary sm:text-2xl">
              {exercise.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-text-muted transition hover:bg-surface-hover hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Anatomy Visualization */}
        <div className="mb-5 flex flex-col items-center rounded-2xl border border-border bg-surface-elevated/60 p-4">
          <AnatomySvg
            primary={exercise.muscleGroup}
            secondary={exercise.secondaryMuscles}
            showBothViews
            className="h-44"
          />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-text-primary">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" />
              Primär: <strong>{MUSCLE_GROUP_LABELS[exercise.muscleGroup]}</strong>
            </span>
            {exercise.secondaryMuscles.length > 0 && (
              <span className="flex items-center gap-1.5 text-text-secondary">
                <span className="h-2.5 w-2.5 rounded-full bg-accent-secondary" />
                Sekundär:{" "}
                {exercise.secondaryMuscles.map((m) => MUSCLE_GROUP_LABELS[m]).join(", ")}
              </span>
            )}
          </div>
        </div>

        {/* Last Performance */}
        {lastPerf && (
          <div className="mb-5 flex items-center justify-between rounded-2xl border border-accent/30 bg-accent-soft px-4 py-3">
            <div className="flex items-center gap-2.5">
              <History className="h-4 w-4 text-accent" />
              <span className="text-xs font-semibold text-text-secondary">Letzte Leistung</span>
            </div>
            <span className="text-sm font-bold text-text-primary">{lastPerf.summary}</span>
          </div>
        )}

        {/* Instructions */}
        <div className="space-y-2.5">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-text-primary">
            <Dumbbell className="h-4 w-4 text-accent" /> Ausführung
          </h3>
          <ol className="space-y-2">
            {exercise.instructions.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-3 rounded-xl bg-surface-elevated/60 p-3 text-sm text-text-secondary"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Coach Tip */}
        {exercise.tips && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-border bg-surface-elevated p-3.5 text-xs text-text-secondary">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div>
              <strong className="text-text-primary">Coach-Tipp:</strong> {exercise.tips}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          {exercise.isCustom ? (
            <button
              type="button"
              onClick={async () => {
                await deleteCustomExercise(exercise.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-danger/30 px-3.5 py-2 text-xs font-semibold text-danger transition hover:bg-danger/10"
            >
              <Trash2 className="h-3.5 w-3.5" /> Löschen
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={handleAddToWorkout}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground transition hover:bg-accent-strong"
          >
            <Play className="h-4 w-4" />
            {activeDraft ? "Zu aktivem Workout hinzufügen" : "Mit dieser Übung starten"}
          </button>
        </div>
      </div>
    </div>
  );
}
