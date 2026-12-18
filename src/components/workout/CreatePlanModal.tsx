"use client";

import React, { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import type { Exercise, MuscleGroup, WorkoutPlan } from "@/types";
import { MUSCLE_GROUP_LABELS } from "@/lib/format";

interface CreatePlanModalProps {
  open: boolean;
  exercises: Exercise[];
  onSave: (plan: Omit<WorkoutPlan, "id" | "userId" | "isDefault">) => Promise<void>;
  onClose: () => void;
}

export function CreatePlanModal({ open, exercises, onSave, onClose }: CreatePlanModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedMinutes, setEstimatedMinutes] = useState(45);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const toggleExercise = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || selectedIds.length === 0) return;
    setSaving(true);
    const focusSet = new Set<MuscleGroup>();
    selectedIds.forEach((id) => {
      const ex = exercises.find((e) => e.id === id);
      if (ex) focusSet.add(ex.muscleGroup);
    });

    await onSave({
      name: name.trim(),
      description: description.trim() || "Individueller Trainingsplan",
      muscleFocus: Array.from(focusSet).slice(0, 4),
      exerciseIds: selectedIds,
      estimatedMinutes,
    });
    setSaving(false);
    setName("");
    setDescription("");
    setSelectedIds([]);
    onClose();
  };

  const filteredExercises = exercises.filter((ex) =>
    ex.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-3xl border border-border bg-surface p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-lg font-bold text-text-primary">Neuen Trainingsplan erstellen</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-text-muted hover:bg-surface-hover"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col space-y-4 overflow-hidden">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                Plan-Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="z. B. Oberkörper Power"
                className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-text-primary outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                Dauer (Min.)
              </label>
              <input
                type="number"
                min={10}
                max={180}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-text-primary outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-text-secondary">
              Beschreibung
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Kurzes Ziel dieses Trainingsplans..."
              className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-text-primary outline-none focus:border-accent"
            />
          </div>

          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-text-secondary">
                Übungen auswählen ({selectedIds.length} gewählt) *
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtern..."
                className="w-40 rounded-lg border border-border bg-surface-elevated px-2.5 py-1 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto rounded-2xl border border-border bg-surface-elevated/40 p-2">
              {filteredExercises.map((ex) => {
                const checked = selectedIds.includes(ex.id);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => toggleExercise(ex.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                      checked
                        ? "bg-accent-soft font-semibold text-text-primary"
                        : "text-text-secondary hover:bg-surface-hover"
                    }`}
                  >
                    <span>
                      {ex.name}{" "}
                      <span className="text-text-muted">
                        ({MUSCLE_GROUP_LABELS[ex.muscleGroup]})
                      </span>
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                        checked
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-text-secondary hover:bg-surface-hover"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={saving || selectedIds.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2 text-xs font-bold text-accent-foreground transition hover:bg-accent-strong disabled:opacity-40"
            >
              <Plus className="h-4 w-4" /> Plan speichern
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
