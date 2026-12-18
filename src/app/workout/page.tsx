"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Camera,
  Check,
  Clock,
  Dumbbell,
  History,
  Pencil,
  Play,
  Plus,
  Save,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import type { Exercise, SetType, WorkoutExerciseLog, WorkoutPlan, WorkoutSet } from "@/types";
import { MUSCLE_GROUP_LABELS, formatDuration, generateId } from "@/lib/format";
import { getLastExercisePerformance } from "@/lib/streaks";
import {
  compressWorkoutPhoto,
  uploadWorkoutPhoto,
  type CompressedPhoto,
} from "@/lib/workoutPhoto";
import { RestTimer } from "@/components/workout/RestTimer";
import { ExercisePickerModal } from "@/components/workout/ExercisePickerModal";
import { CreatePlanModal } from "@/components/workout/CreatePlanModal";

const SET_TYPE_META: Record<
  SetType,
  { short: string; label: string; badgeClass: string }
> = {
  normal: {
    short: "N",
    label: "Normal",
    badgeClass: "bg-surface text-text-secondary border-border",
  },
  warmup: {
    short: "W",
    label: "Warm-up",
    badgeClass: "bg-warning/20 text-warning border-warning/40",
  },
  superset: {
    short: "S",
    label: "Supersatz",
    badgeClass: "bg-accent-secondary/20 text-accent-secondary border-accent-secondary/40",
  },
  dropset: {
    short: "D",
    label: "Dropsatz",
    badgeClass: "bg-purple-500/20 text-purple-400 border-purple-500/40",
  },
  failure: {
    short: "F",
    label: "Failure",
    badgeClass: "bg-danger/20 text-danger border-danger/40",
  },
};

const SET_TYPE_ORDER: SetType[] = ["normal", "warmup", "superset", "dropset", "failure"];

export default function WorkoutPage() {
  const router = useRouter();
  const {
    user,
    exercises,
    workouts,
    plans,
    activeDraft,
    setActiveDraft,
    saveWorkoutSession,
    addWorkoutPlan,
    updateWorkoutPlan,
    deleteWorkoutPlan,
    restoreDefaultPlans,
    hasHiddenDefaultPlans,
    stravaStatus,
    pushToast,
  } = useApp();

  const unit = user?.weightUnit ?? "kg";
  const defaultRest = user?.defaultRestSeconds ?? 90;
  const autoStartRest = user?.autoStartRestTimer ?? true;

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restTrigger, setRestTrigger] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<WorkoutPlan | null>(null);
  const [saving, setSaving] = useState(false);
  const [shareToFeed, setShareToFeed] = useState(true);
  const [postToStrava, setPostToStrava] = useState(true);
  const [pendingPhoto, setPendingPhoto] = useState<CompressedPhoto | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setPostToStrava(stravaStatus.autoPost);
  }, [stravaStatus.autoPost]);

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressWorkoutPhoto(file);
      setPendingPhoto(compressed);
    } catch (err) {
      pushToast({
        title: "Foto konnte nicht geladen werden",
        description: err instanceof Error ? err.message : "Ungültiges Bild",
        type: "warning",
      });
    } finally {
      e.target.value = "";
    }
  };

  // Live elapsed timer
  useEffect(() => {
    if (!activeDraft) {
      setElapsedSeconds(0);
      return;
    }
    const update = () => {
      const start = new Date(activeDraft.startedAt).getTime();
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [activeDraft]);

  const buildExerciseLog = (ex: Exercise): WorkoutExerciseLog => {
    const last = getLastExercisePerformance(workouts, ex.id, unit);
    const lastLooksCardio = Boolean(
      last &&
        last.bestWeight === 0 &&
        last.bestReps === 0 &&
        last.sets.some((s) => (s.distance ?? 0) > 0 || (s.durationSeconds ?? 0) > 0)
    );
    const isCardio = ex.muscleGroup === "cardio" || lastLooksCardio;
    const baseWeight = last?.bestWeight ?? 0;
    const baseReps = last?.bestReps ?? 10;

    const initialSets: WorkoutSet[] =
      last && last.sets.length > 0
        ? last.sets.map((s) => ({
            id: generateId("set"),
            weight: s.weight,
            reps: s.reps,
            distance: s.distance ?? null,
            durationSeconds: s.durationSeconds ?? null,
            rpe: null,
            completed: false,
          }))
        : isCardio
          ? [
              {
                id: generateId("set"),
                weight: 0,
                reps: 0,
                distance: 0,
                durationSeconds: 0,
                rpe: null,
                completed: false,
              },
            ]
          : [
              { id: generateId("set"), weight: baseWeight, reps: baseReps, rpe: null, completed: false },
              { id: generateId("set"), weight: baseWeight, reps: baseReps, rpe: null, completed: false },
              { id: generateId("set"), weight: baseWeight, reps: baseReps, rpe: null, completed: false },
            ];

    return {
      id: generateId("wex"),
      exerciseId: ex.id,
      exerciseName: ex.name,
      muscleGroup: ex.muscleGroup,
      trackingMode: isCardio ? "cardio" : "strength",
      notes: "",
      sets: initialSets,
    };
  };

  const startBlankWorkout = () => {
    setActiveDraft({
      title: "Freies Workout",
      planId: null,
      startedAt: new Date().toISOString(),
      notes: "",
      exercises: [],
    });
    setPickerOpen(true);
  };

  const startFromPlan = (plan: WorkoutPlan) => {
    const logs: WorkoutExerciseLog[] = [];
    for (const exId of plan.exerciseIds) {
      const ex = exercises.find((e) => e.id === exId);
      if (ex) logs.push(buildExerciseLog(ex));
    }
    setActiveDraft({
      title: plan.name,
      planId: plan.id,
      startedAt: new Date().toISOString(),
      notes: "",
      exercises: logs,
    });
    pushToast({
      title: "Workout gestartet",
      description: `${plan.name} (${logs.length} Übungen)`,
      type: "info",
    });
  };

  const handleAddExercise = (ex: Exercise) => {
    const log = buildExerciseLog(ex);
    setActiveDraft((prev) =>
      prev
        ? { ...prev, exercises: [...prev.exercises, log] }
        : {
            title: "Freies Workout",
            planId: null,
            startedAt: new Date().toISOString(),
            notes: "",
            exercises: [log],
          }
    );
  };

  const removeExercise = (logId: string) => {
    setActiveDraft((prev) =>
      prev ? { ...prev, exercises: prev.exercises.filter((e) => e.id !== logId) } : null
    );
  };

  const updateExerciseNotes = (logId: string, notes: string) => {
    setActiveDraft((prev) =>
      prev
        ? {
            ...prev,
            exercises: prev.exercises.map((e) => (e.id === logId ? { ...e, notes } : e)),
          }
        : null
    );
  };

  const toggleExerciseMode = (logId: string) => {
    setActiveDraft((prev) =>
      prev
        ? {
            ...prev,
            exercises: prev.exercises.map((e) =>
              e.id === logId
                ? {
                    ...e,
                    trackingMode:
                      (e.trackingMode ?? (e.muscleGroup === "cardio" ? "cardio" : "strength")) ===
                      "cardio"
                        ? "strength"
                        : "cardio",
                  }
                : e
            ),
          }
        : null
    );
  };

  const addSet = (logId: string) => {
    setActiveDraft((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          if (ex.id !== logId) return ex;
          const lastSet = ex.sets[ex.sets.length - 1];
          const isCardio =
            (ex.trackingMode ?? (ex.muscleGroup === "cardio" ? "cardio" : "strength")) === "cardio";
          return {
            ...ex,
            sets: [
              ...ex.sets,
              {
                id: generateId("set"),
                weight: isCardio ? 0 : (lastSet?.weight ?? 0),
                reps: isCardio ? 0 : (lastSet?.reps ?? 10),
                distance: isCardio ? (lastSet?.distance ?? 0) : null,
                durationSeconds: isCardio ? (lastSet?.durationSeconds ?? 0) : null,
                rpe: null,
                completed: false,
              },
            ],
          };
        }),
      };
    });
  };

  const updateSet = (
    logId: string,
    setId: string,
    patch: Partial<WorkoutSet>,
    triggerTimerIfCompleted = false
  ) => {
    setActiveDraft((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          if (ex.id !== logId) return ex;
          return {
            ...ex,
            sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
          };
        }),
      };
    });

    if (triggerTimerIfCompleted && patch.completed && autoStartRest) {
      setRestTrigger((c) => c + 1);
    }
  };

  const deleteSet = (logId: string, setId: string) => {
    setActiveDraft((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) =>
          ex.id === logId ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) } : ex
        ),
      };
    });
  };

  const liveStats = useMemo(() => {
    if (!activeDraft) return { completedSets: 0, totalSets: 0, volume: 0 };
    let completedSets = 0;
    let totalSets = 0;
    let volume = 0;
    for (const ex of activeDraft.exercises) {
      for (const s of ex.sets) {
        totalSets++;
        if (s.completed) {
          completedSets++;
          volume += (Number(s.weight) || 0) * (Number(s.reps) || 0);
        }
      }
    }
    return { completedSets, totalSets, volume };
  }, [activeDraft]);

  const handleFinishWorkout = async () => {
    if (!activeDraft) return;
    if (liveStats.completedSets === 0) {
      pushToast({
        title: "Noch keine abgeschlossenen Sätze",
        description: "Hake mindestens einen Satz ab, bevor du das Workout speicherst.",
        type: "warning",
      });
      return;
    }

    setSaving(true);
    let uploadedPhotoUrl: string | null = null;
    if (pendingPhoto) {
      try {
        uploadedPhotoUrl = await uploadWorkoutPhoto(
          user?.id ?? "local-guest-athlete",
          pendingPhoto
        );
      } catch (err) {
        pushToast({
          title: "Foto-Upload fehlgeschlagen",
          description: err instanceof Error ? err.message : "Workout wird ohne Foto gespeichert.",
          type: "warning",
        });
      }
    }

    const cleanedExercises = activeDraft.exercises
      .map((ex) => ({
        ...ex,
        notes: ex.notes?.trim() || undefined,
        sets: ex.sets.filter((s) => s.completed),
      }))
      .filter((ex) => ex.sets.length > 0);

    await saveWorkoutSession(
      {
        title: activeDraft.title.trim() || "Workout",
        planId: activeDraft.planId ?? null,
        startedAt: activeDraft.startedAt,
        completedAt: new Date().toISOString(),
        durationSeconds: Math.max(60, elapsedSeconds),
        notes: activeDraft.notes.trim() || undefined,
        photoUrl: uploadedPhotoUrl,
        exercises: cleanedExercises,
        totalVolume: liveStats.volume,
        totalSets: liveStats.completedSets,
      },
      {
        shareToFeed,
        caption: activeDraft.notes.trim(),
        visibility: "friends",
        photoUrl: uploadedPhotoUrl,
        postToStrava: stravaStatus.connected && postToStrava,
      }
    );
    setPendingPhoto(null);
    setSaving(false);
    router.push(shareToFeed ? "/friends" : "/history");
  };

  // ===================== LAUNCHER STATE (NO ACTIVE WORKOUT) =====================
  if (!activeDraft) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Workout starten</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Starte eine freie Einheit oder wähle einen deiner Trainingspläne.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingPlan(null);
              setPlanModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-text-primary transition hover:border-accent"
          >
            <Plus className="h-4 w-4 text-accent" /> Neuer Plan
          </button>
        </div>

        {/* Quick Blank Workout CTA */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-accent/40 bg-gradient-to-br from-accent-soft via-surface to-surface p-6 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground">
              Schnellstart
            </span>
            <h2 className="mt-2 text-xl font-bold text-text-primary">Freies Workout starten</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Wähle Übungen flexibel während des Trainings aus und nutze den integrierten
              Pausen-Timer.
            </p>
          </div>
          <button
            type="button"
            onClick={startBlankWorkout}
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-accent px-6 py-3.5 text-sm font-bold text-accent-foreground shadow-md transition hover:bg-accent-strong"
          >
            <Play className="h-4 w-4" /> Leeres Workout
          </button>
        </div>

        {/* Workout Plans Grid */}
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-text-primary">Deine Trainingspläne</h2>
            {hasHiddenDefaultPlans && (
              <button
                type="button"
                onClick={restoreDefaultPlans}
                className="text-xs font-semibold text-accent hover:underline"
              >
                Starter-Pläne wiederherstellen
              </button>
            )}
          </div>
          {plans.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-surface p-8 text-center">
              <p className="text-sm font-bold text-text-primary">Keine Trainingspläne vorhanden</p>
              <p className="mt-1 text-xs text-text-secondary">
                Erstelle deinen eigenen Trainingsplan oder stelle die Starter-Pläne wieder her.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingPlan(null);
                    setPlanModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-foreground"
                >
                  <Plus className="h-3.5 w-3.5" /> Neuen Plan erstellen
                </button>
                {hasHiddenDefaultPlans && (
                  <button
                    type="button"
                    onClick={restoreDefaultPlans}
                    className="rounded-xl border border-border bg-surface-elevated px-4 py-2 text-xs font-semibold text-text-primary"
                  >
                    Starter-Pläne wiederherstellen
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-5 transition hover:border-accent/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {plan.muscleFocus.map((m) => (
                          <span
                            key={m}
                            className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent"
                          >
                            {MUSCLE_GROUP_LABELS[m]}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPlan(plan);
                            setPlanModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-accent"
                          title="Plan bearbeiten"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Trainingsplan „${plan.name}“ wirklich löschen?`)) {
                              void deleteWorkoutPlan(plan.id);
                            }
                          }}
                          className="rounded-lg p-1.5 text-text-muted hover:bg-danger/10 hover:text-danger"
                          title="Plan löschen"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-text-primary">{plan.name}</h3>
                    <p className="mt-1 text-xs text-text-secondary">{plan.description}</p>
                    <p className="mt-3 text-xs text-text-muted">
                      {plan.exerciseIds.length} Übungen · ca. {plan.estimatedMinutes} Min.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => startFromPlan(plan)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-surface-elevated py-2.5 text-xs font-bold text-text-primary transition hover:bg-accent hover:text-accent-foreground"
                  >
                    <Play className="h-3.5 w-3.5" /> Plan starten
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <CreatePlanModal
          open={planModalOpen}
          exercises={exercises}
          initialPlan={editingPlan}
          onSave={async (plan) => {
            if (editingPlan) {
              await updateWorkoutPlan(editingPlan.id, plan);
            } else {
              await addWorkoutPlan(plan);
            }
          }}
          onClose={() => {
            setPlanModalOpen(false);
            setEditingPlan(null);
          }}
        />
      </div>
    );
  }

  // ===================== LIVE WORKOUT MODE =====================
  return (
    <div className="space-y-5">
      {/* Sticky Live Header */}
      <div className="rounded-3xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-accent">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              Live-Workout
            </div>
            <input
              type="text"
              value={activeDraft.title}
              onChange={(e) =>
                setActiveDraft((prev) => (prev ? { ...prev, title: e.target.value } : null))
              }
              className="mt-1 w-full bg-transparent text-xl font-bold text-text-primary outline-none focus:underline sm:text-2xl"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Aktives Workout wirklich verwerfen?")) {
                  setActiveDraft(null);
                }
              }}
              className="rounded-xl border border-border px-3 py-2 text-xs font-semibold text-text-secondary hover:border-danger/50 hover:text-danger"
            >
              Verwerfen
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleFinishWorkout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-foreground shadow-sm transition hover:bg-accent-strong disabled:opacity-50 sm:text-sm"
            >
              <Save className="h-4 w-4" />
              {saving ? "Speichert..." : "Abschließen"}
            </button>
          </div>
        </div>

        {/* Live Metrics Bar */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-surface-elevated p-3 text-center">
          <div>
            <p className="flex items-center justify-center gap-1 text-[11px] text-text-muted">
              <Clock className="h-3.5 w-3.5" /> Dauer
            </p>
            <p className="mt-0.5 text-base font-bold tabular-nums text-text-primary">
              {formatDuration(elapsedSeconds)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-text-muted">Sätze</p>
            <p className="mt-0.5 text-base font-bold tabular-nums text-text-primary">
              {liveStats.completedSets} / {liveStats.totalSets}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-text-muted">Volumen</p>
            <p className="mt-0.5 text-base font-bold tabular-nums text-accent">
              {Math.round(liveStats.volume).toLocaleString("de-DE")} {unit}
            </p>
          </div>
        </div>
      </div>

      {/* Integrated Rest Timer */}
      <RestTimer
        defaultSeconds={defaultRest}
        triggerCount={restTrigger}
        onComplete={() =>
          pushToast({
            title: "Pause beendet!",
            description: "Bereit für den nächsten Satz.",
            type: "info",
          })
        }
      />

      {/* Exercise Cards */}
      {activeDraft.exercises.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
          <Dumbbell className="mx-auto h-10 w-10 text-text-muted" />
          <p className="mt-3 text-base font-bold text-text-primary">Noch keine Übungen im Workout</p>
          <p className="mt-1 text-sm text-text-secondary">
            Füge deine erste Übung aus der Bibliothek hinzu, um Sätze zu loggen.
          </p>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground"
          >
            <Plus className="h-4 w-4" /> Übung hinzufügen
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeDraft.exercises.map((exLog) => {
            const lastPerf = getLastExercisePerformance(workouts, exLog.exerciseId, unit);
            const isCardioMode =
              (exLog.trackingMode ?? (exLog.muscleGroup === "cardio" ? "cardio" : "strength")) ===
              "cardio";
            return (
              <div
                key={exLog.id}
                className="rounded-3xl border border-border bg-surface p-4 sm:p-5"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-semibold text-accent">
                      {MUSCLE_GROUP_LABELS[exLog.muscleGroup]}
                    </span>
                    <h3 className="text-base font-bold text-text-primary sm:text-lg">
                      {exLog.exerciseName}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {lastPerf ? (
                        <p className="inline-flex items-center gap-1.5 rounded-lg bg-surface-elevated px-2.5 py-1 text-xs font-medium text-text-secondary">
                          <History className="h-3.5 w-3.5 text-accent" />
                          Letztes Mal: <strong className="text-text-primary">{lastPerf.summary}</strong>
                        </p>
                      ) : (
                        <p className="text-xs text-text-muted">
                          Premiere — noch keine vorherige Leistung geloggt
                        </p>
                      )}
                      {lastPerf?.lastNote && (
                        <p className="inline-flex items-center gap-1.5 rounded-lg border border-accent/25 bg-accent-soft px-2.5 py-1 text-xs text-text-primary">
                          <StickyNote className="h-3.5 w-3.5 shrink-0 text-accent" />
                          <span className="truncate">Notiz: „{lastPerf.lastNote}“</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleExerciseMode(exLog.id)}
                      title="Zwischen Kraft (kg/Reps) und Cardio (km/Min) wechseln"
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                        isCardioMode
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-surface-elevated text-text-secondary hover:border-accent"
                      }`}
                    >
                      {isCardioMode ? (
                        <>
                          <Activity className="h-3.5 w-3.5" /> Cardio
                        </>
                      ) : (
                        <>
                          <Dumbbell className="h-3.5 w-3.5" /> Kraft
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeExercise(exLog.id)}
                      className="rounded-xl p-2 text-text-muted hover:bg-danger/10 hover:text-danger"
                      title="Übung entfernen"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Per-Exercise Note Input */}
                <div className="mb-3 flex items-center gap-2 rounded-xl border border-border/80 bg-surface-elevated/50 px-3 py-1.5">
                  <StickyNote className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                  <input
                    type="text"
                    value={exLog.notes ?? ""}
                    onChange={(e) => updateExerciseNotes(exLog.id, e.target.value)}
                    placeholder="Übungs-Notiz (z. B. Sitzhöhe 4, Griff, Technik-Hinweis)..."
                    className="w-full bg-transparent text-xs text-text-primary placeholder:text-text-muted outline-none"
                  />
                </div>

                {/* Sets Table */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-text-muted">
                    <span>Satz-Typ antippen:</span>
                    <span className="rounded bg-warning/15 px-1.5 py-0.5 font-semibold text-warning">W = Warm-up</span>
                    <span className="rounded bg-accent-secondary/15 px-1.5 py-0.5 font-semibold text-accent-secondary">S = Supersatz</span>
                    <span className="rounded bg-purple-500/15 px-1.5 py-0.5 font-semibold text-purple-400">D = Dropsatz</span>
                    <span className="rounded bg-danger/15 px-1.5 py-0.5 font-semibold text-danger">F = Failure</span>
                  </div>

                  <div className="grid grid-cols-[2.6rem_1fr_1fr_4rem_2.6rem_2rem] items-center gap-2 px-1 text-[11px] font-bold tracking-wider text-text-muted uppercase">
                    <span>Typ</span>
                    <span>{isCardioMode ? "Distanz (km)" : `Gewicht (${unit})`}</span>
                    <span>{isCardioMode ? "Zeit (Min)" : "Reps"}</span>
                    <span>RPE</span>
                    <span className="text-center">Done</span>
                    <span />
                  </div>

                  {exLog.sets.map((s, idx) => {
                    const currentType: SetType = s.setType ?? "normal";
                    const meta = SET_TYPE_META[currentType];
                    const nextType =
                      SET_TYPE_ORDER[
                        (SET_TYPE_ORDER.indexOf(currentType) + 1) % SET_TYPE_ORDER.length
                      ];
                    const durationMins =
                      s.durationSeconds && s.durationSeconds > 0
                        ? Math.round((s.durationSeconds / 60) * 10) / 10
                        : 0;

                    return (
                      <div
                        key={s.id}
                        className={`grid grid-cols-[2.6rem_1fr_1fr_4rem_2.6rem_2rem] items-center gap-2 rounded-2xl border p-1.5 transition ${
                          s.completed
                            ? "border-accent/40 bg-accent-soft"
                            : "border-border bg-surface-elevated/50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => updateSet(exLog.id, s.id, { setType: nextType })}
                          title={`Typ: ${meta.label} — tippen zum Wechseln`}
                          className={`flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-extrabold transition hover:scale-105 ${meta.badgeClass}`}
                        >
                          {currentType === "normal" ? idx + 1 : meta.short}
                        </button>

                        {isCardioMode ? (
                          <>
                            <input
                              type="number"
                              step="0.1"
                              min={0}
                              value={s.distance ?? 0}
                              onChange={(e) =>
                                updateSet(exLog.id, s.id, {
                                  distance: Math.max(0, Number(e.target.value)),
                                })
                              }
                              className="w-full rounded-xl border border-border bg-surface px-2.5 py-1.5 text-center text-sm font-semibold tabular-nums text-text-primary outline-none focus:border-accent"
                            />
                            <input
                              type="number"
                              step="0.5"
                              min={0}
                              value={durationMins}
                              onChange={(e) =>
                                updateSet(exLog.id, s.id, {
                                  durationSeconds: Math.max(0, Math.round(Number(e.target.value) * 60)),
                                })
                              }
                              className="w-full rounded-xl border border-border bg-surface px-2.5 py-1.5 text-center text-sm font-semibold tabular-nums text-text-primary outline-none focus:border-accent"
                            />
                          </>
                        ) : (
                          <>
                            <input
                              type="number"
                              step="0.5"
                              min={0}
                              value={s.weight}
                              onChange={(e) =>
                                updateSet(exLog.id, s.id, { weight: Number(e.target.value) })
                              }
                              className="w-full rounded-xl border border-border bg-surface px-2.5 py-1.5 text-center text-sm font-semibold tabular-nums text-text-primary outline-none focus:border-accent"
                            />

                            <input
                              type="number"
                              min={0}
                              value={s.reps}
                              onChange={(e) =>
                                updateSet(exLog.id, s.id, { reps: Number(e.target.value) })
                              }
                              className="w-full rounded-xl border border-border bg-surface px-2.5 py-1.5 text-center text-sm font-semibold tabular-nums text-text-primary outline-none focus:border-accent"
                            />
                          </>
                        )}

                      <select
                        value={s.rpe ?? ""}
                        onChange={(e) =>
                          updateSet(exLog.id, s.id, {
                            rpe: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        className="w-full rounded-xl border border-border bg-surface px-1.5 py-1.5 text-center text-xs font-medium text-text-secondary outline-none focus:border-accent"
                      >
                        <option value="">–</option>
                        {[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((val) => (
                          <option key={val} value={val}>
                            {val}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          updateSet(exLog.id, s.id, { completed: !s.completed }, true)
                        }
                        className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                          s.completed
                            ? "bg-accent text-accent-foreground shadow-sm"
                            : "border border-border bg-surface text-text-muted hover:border-accent hover:text-accent"
                        }`}
                        aria-label="Satz abschließen"
                      >
                        <Check className="h-4 w-4" />
                      </button>

                        <button
                          type="button"
                          onClick={() => deleteSet(exLog.id, s.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-danger"
                          aria-label="Satz löschen"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => addSet(exLog.id)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-xs font-semibold text-text-secondary transition hover:border-accent hover:text-accent"
                >
                  <Plus className="h-3.5 w-3.5" /> Satz hinzufügen
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Exercise & Notes */}
      <button
        type="button"
        onClick={() => setPickerOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-accent/40 bg-accent-soft py-3.5 text-sm font-bold text-accent transition hover:bg-accent hover:text-accent-foreground"
      >
        <Plus className="h-4 w-4" /> Übung hinzufügen
      </button>

      <div className="space-y-3 rounded-3xl border border-border bg-surface p-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
            Workout-Notizen / Feed-Kommentar (optional)
          </label>
          <textarea
            rows={2}
            value={activeDraft.notes}
            onChange={(e) =>
              setActiveDraft((prev) => (prev ? { ...prev, notes: e.target.value } : null))
            }
            placeholder="Wie lief das Training? Wird beim Teilen auch als Beitragstext genutzt..."
            className="w-full rounded-xl border border-border bg-surface-elevated p-3 text-sm text-text-primary outline-none focus:border-accent"
          />
        </div>

        {/* Optional Workout Photo Upload (compressed to ~150 KB in Supabase Storage) */}
        <div className="space-y-2">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoPick}
            className="hidden"
          />
          {pendingPhoto ? (
            <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-elevated">
              <img
                src={pendingPhoto.previewDataUrl}
                alt="Workout-Foto Vorschau"
                className="max-h-64 w-full object-cover"
              />
              <div className="absolute right-2 bottom-2 left-2 flex items-center justify-between gap-2">
                <span className="rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                  Komprimiert: ~{pendingPhoto.sizeKb} KB
                </span>
                <button
                  type="button"
                  onClick={() => setPendingPhoto(null)}
                  className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs hover:bg-danger"
                >
                  <X className="h-3.5 w-3.5" /> Entfernen
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-surface-elevated/50 py-2.5 text-xs font-semibold text-text-secondary transition hover:border-accent hover:text-text-primary"
            >
              <Camera className="h-4 w-4 text-accent" /> Workout-Foto anhängen (optional)
            </button>
          )}
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-surface-elevated/60 px-3.5 py-2.5">
          <div>
            <p className="text-xs font-bold text-text-primary">Im Freunde-Feed als Beitrag teilen</p>
            <p className="text-[11px] text-text-muted">
              Deine Freunde sehen dein Workout und können Kudos & Kommentare dalassen.
            </p>
          </div>
          <input
            type="checkbox"
            checked={shareToFeed}
            onChange={(e) => setShareToFeed(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </label>

        {stravaStatus.connected && (
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#fc4c02]/30 bg-[#fc4c02]/5 px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold text-text-primary">
                Automatisch auf Strava posten
              </p>
              <p className="text-[11px] text-text-muted">
                Lädt Titel, Dauer, Übungen, Sätze & Volumen direkt in dein Strava-Profil hoch.
              </p>
            </div>
            <input
              type="checkbox"
              checked={postToStrava}
              onChange={(e) => setPostToStrava(e.target.checked)}
              className="h-4 w-4 accent-[#fc4c02]"
            />
          </label>
        )}
      </div>

      <ExercisePickerModal
        open={pickerOpen}
        exercises={exercises}
        onSelect={handleAddExercise}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
