"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import type { EquipmentType, Exercise, MuscleGroup } from "@/types";
import { DIFFICULTY_LABELS, EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS } from "@/lib/format";
import { AnatomySvg } from "@/components/exercises/AnatomySvg";

interface CustomExerciseModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (exercise: Omit<Exercise, "id" | "isCustom" | "userId">) => Promise<void>;
}

const MUSCLE_GROUPS = Object.keys(MUSCLE_GROUP_LABELS) as MuscleGroup[];
const EQUIPMENT_TYPES = Object.keys(EQUIPMENT_LABELS) as EquipmentType[];

export function CustomExerciseModal({ open, onClose, onSave }: CustomExerciseModalProps) {
  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>("brust");
  const [secondaryMuscles, setSecondaryMuscles] = useState<MuscleGroup[]>([]);
  const [equipment, setEquipment] = useState<EquipmentType>("kurzhantel");
  const [difficulty, setDifficulty] = useState<Exercise["difficulty"]>("anfaenger");
  const [instructionsText, setInstructionsText] = useState("");
  const [tips, setTips] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const toggleSecondary = (m: MuscleGroup) => {
    if (m === muscleGroup) return;
    setSecondaryMuscles((prev) =>
      prev.includes(m) ? prev.filter((item) => item !== m) : [...prev, m]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const instructions = instructionsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    await onSave({
      name: name.trim(),
      muscleGroup,
      secondaryMuscles: secondaryMuscles.filter((m) => m !== muscleGroup),
      equipment,
      difficulty,
      instructions:
        instructions.length > 0
          ? instructions
          : ["Kontrollierte Ausführung über den vollen Bewegungsumfang."],
      tips: tips.trim() || "Achte auf saubere Technik und gleichmäßige Atmung.",
    });

    setSaving(false);
    setName("");
    setSecondaryMuscles([]);
    setInstructionsText("");
    setTips("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-surface p-5 shadow-2xl sm:p-6">
        <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Eigene Übung hinzufügen</h2>
            <p className="text-xs text-text-secondary">
              Wird in deiner persönlichen Übungsbibliothek gespeichert.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-text-muted transition hover:bg-surface-hover hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="space-y-4 sm:col-span-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  Übungsname *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="z. B. Landmine Press"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                    Hauptmuskelgruppe
                  </label>
                  <select
                    value={muscleGroup}
                    onChange={(e) => setMuscleGroup(e.target.value as MuscleGroup)}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
                  >
                    {MUSCLE_GROUPS.map((m) => (
                      <option key={m} value={m}>
                        {MUSCLE_GROUP_LABELS[m]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                    Equipment
                  </label>
                  <select
                    value={equipment}
                    onChange={(e) => setEquipment(e.target.value as EquipmentType)}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
                  >
                    {EQUIPMENT_TYPES.map((eq) => (
                      <option key={eq} value={eq}>
                        {EQUIPMENT_LABELS[eq]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  Schwierigkeit
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["anfaenger", "fortgeschritten", "profi"] as const).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${
                        difficulty === diff
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-surface-elevated text-text-secondary"
                      }`}
                    >
                      {DIFFICULTY_LABELS[diff]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Anatomy Preview */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface-elevated/60 p-3">
              <AnatomySvg primary={muscleGroup} secondary={secondaryMuscles} className="h-36" />
              <span className="mt-2 text-[11px] font-medium text-text-muted">Live-Vorschau</span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
              Sekundäre Muskelgruppen (optional)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {MUSCLE_GROUPS.filter((m) => m !== muscleGroup && m !== "ganzkoerper").map((m) => {
                const selected = secondaryMuscles.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleSecondary(m)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      selected
                        ? "border-accent-secondary bg-accent-secondary/20 text-accent-secondary"
                        : "border-border bg-surface-elevated text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {MUSCLE_GROUP_LABELS[m]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
              Ausführungs-Schritte (eine Zeile pro Schritt)
            </label>
            <textarea
              rows={3}
              value={instructionsText}
              onChange={(e) => setInstructionsText(e.target.value)}
              placeholder={"1. Ausgangsposition einnehmen...\n2. Gewicht kontrolliert bewegen..."}
              className="w-full rounded-xl border border-border bg-surface-elevated p-3 text-sm text-text-primary outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
              Coach-Tipp
            </label>
            <input
              type="text"
              value={tips}
              onChange={(e) => setTips(e.target.value)}
              placeholder="z. B. Schulterblätter durchgehend fixieren"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-text-secondary transition hover:bg-surface-hover"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground transition hover:bg-accent-strong disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {saving ? "Speichert..." : "Übung speichern"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
