"use client";

import React, { useMemo, useState } from "react";
import { Filter, Plus, Search, Sparkles, X } from "lucide-react";
import { useApp } from "@/context/AppProvider";
import type { EquipmentType, Exercise, MuscleGroup } from "@/types";
import { DIFFICULTY_LABELS, EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS } from "@/lib/format";
import { AnatomySvg } from "@/components/exercises/AnatomySvg";
import { CustomExerciseModal } from "@/components/exercises/CustomExerciseModal";
import { ExerciseDetailModal } from "@/components/exercises/ExerciseDetailModal";

const MUSCLE_GROUPS = Object.keys(MUSCLE_GROUP_LABELS) as MuscleGroup[];
const EQUIPMENT_TYPES = Object.keys(EQUIPMENT_LABELS) as EquipmentType[];

export default function ExercisesPage() {
  const { exercises, addCustomExercise } = useApp();

  const [query, setQuery] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | "alle">("alle");
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentType | "alle">("alle");
  const [onlyCustom, setOnlyCustom] = useState(false);
  const [showEquipmentFilter, setShowEquipmentFilter] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (onlyCustom && !ex.isCustom) return false;
      if (selectedMuscle !== "alle" && ex.muscleGroup !== selectedMuscle) return false;
      if (selectedEquipment !== "alle" && ex.equipment !== selectedEquipment) return false;
      if (q) {
        const matchName = ex.name.toLowerCase().includes(q);
        const matchMuscle = MUSCLE_GROUP_LABELS[ex.muscleGroup].toLowerCase().includes(q);
        const matchEquip = EQUIPMENT_LABELS[ex.equipment].toLowerCase().includes(q);
        if (!matchName && !matchMuscle && !matchEquip) return false;
      }
      return true;
    });
  }, [exercises, onlyCustom, query, selectedEquipment, selectedMuscle]);

  const hasFilters =
    query.trim() !== "" ||
    selectedMuscle !== "alle" ||
    selectedEquipment !== "alle" ||
    onlyCustom;

  const resetFilters = () => {
    setQuery("");
    setSelectedMuscle("alle");
    setSelectedEquipment("alle");
    setOnlyCustom(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Übungsbibliothek</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {exercises.length} Kraft- & Bodyweight-Übungen mit Muskel-Anatomie & Technik-Guides.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-accent-foreground shadow-sm transition hover:bg-accent-strong"
        >
          <Plus className="h-4 w-4" /> Eigene Übung
        </button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-4 rounded-3xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Übung, Muskelgruppe oder Equipment suchen..."
              className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-9 pl-10 text-sm text-text-primary outline-none transition focus:border-accent"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowEquipmentFilter((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              showEquipmentFilter || selectedEquipment !== "alle"
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-surface-elevated text-text-secondary hover:text-text-primary"
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            {selectedEquipment === "alle" ? "Equipment" : EQUIPMENT_LABELS[selectedEquipment]}
          </button>

          <button
            type="button"
            onClick={() => setOnlyCustom((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              onlyCustom
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-surface-elevated text-text-secondary hover:text-text-primary"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" /> Eigene
          </button>
        </div>

        {/* Muscle Group Pills */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-text-muted uppercase">
            <Filter className="h-3 w-3" /> Muskelgruppe
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedMuscle("alle")}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                selectedMuscle === "alle"
                  ? "bg-accent text-accent-foreground"
                  : "bg-surface-elevated text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              }`}
            >
              Alle
            </button>
            {MUSCLE_GROUPS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMuscle(m)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  selectedMuscle === m
                    ? "bg-accent text-accent-foreground"
                    : "bg-surface-elevated text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                }`}
              >
                {MUSCLE_GROUP_LABELS[m]}
              </button>
            ))}
          </div>
        </div>

        {/* Equipment Pills (collapsible for cleaner layout) */}
        {showEquipmentFilter && (
          <div className="border-t border-border/60 pt-3">
            <div className="mb-2 text-[11px] font-bold tracking-wider text-text-muted uppercase">
              Equipment
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedEquipment("alle")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  selectedEquipment === "alle"
                    ? "bg-accent-secondary text-bg font-semibold"
                    : "border border-border bg-surface-elevated text-text-secondary hover:text-text-primary"
                }`}
              >
                Alle Geräte
              </button>
              {EQUIPMENT_TYPES.map((eq) => (
                <button
                  key={eq}
                  type="button"
                  onClick={() => setSelectedEquipment(eq)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    selectedEquipment === eq
                      ? "bg-accent-secondary text-bg font-semibold"
                      : "border border-border bg-surface-elevated text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {EQUIPMENT_LABELS[eq]}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-1 text-xs text-text-muted">
          <span>
            <strong className="text-text-primary">{filtered.length}</strong> von {exercises.length}{" "}
            Übungen angezeigt
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-accent hover:underline"
            >
              Filter zurücksetzen
            </button>
          )}
        </div>
      </div>

      {/* Exercise Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-base font-bold text-text-primary">Keine passenden Übungen gefunden</p>
          <p className="mt-1 text-sm text-text-secondary">
            Passe deine Filter an oder lege deine eigene Übung direkt an.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-text-primary hover:bg-surface-hover"
            >
              Filter zurücksetzen
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-foreground"
            >
              <Plus className="h-3.5 w-3.5" /> Eigene Übung erstellen
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => setSelectedExercise(ex)}
              className="group flex flex-col justify-between rounded-3xl border border-border bg-surface p-4 text-left transition-all hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                      {MUSCLE_GROUP_LABELS[ex.muscleGroup]}
                    </span>
                    {ex.isCustom && (
                      <span className="rounded-full bg-accent-secondary/20 px-2 py-0.5 text-[10px] font-semibold text-accent-secondary">
                        Eigene
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-base font-bold text-text-primary group-hover:text-accent">
                    {ex.name}
                  </h3>
                  <p className="mt-1 text-xs text-text-muted">
                    {EQUIPMENT_LABELS[ex.equipment]} · {DIFFICULTY_LABELS[ex.difficulty]}
                  </p>
                  {ex.secondaryMuscles.length > 0 && (
                    <p className="mt-2 line-clamp-1 text-[11px] text-text-secondary">
                      + {ex.secondaryMuscles.map((m) => MUSCLE_GROUP_LABELS[m]).join(", ")}
                    </p>
                  )}
                </div>

                {/* Compact Anatomy SVG */}
                <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-2xl bg-surface-elevated/80 p-1.5">
                  <AnatomySvg
                    primary={ex.muscleGroup}
                    secondary={ex.secondaryMuscles}
                    className="h-24"
                  />
                </div>
              </div>

              <p className="mt-3 line-clamp-2 border-t border-border/70 pt-2.5 text-xs text-text-secondary">
                {ex.tips}
              </p>
            </button>
          ))}
        </div>
      )}

      <CustomExerciseModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSave={async (ex) => {
          await addCustomExercise(ex);
        }}
      />

      <ExerciseDetailModal
        exercise={selectedExercise}
        onClose={() => setSelectedExercise(null)}
      />
    </div>
  );
}
