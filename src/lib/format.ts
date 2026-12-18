import type { EquipmentType, MuscleGroup, TrainingGoal, WeightUnit } from "@/types";

export const MUSCLE_GROUP_LABELS: Record<MuscleGroup, string> = {
  brust: "Brust",
  ruecken: "Rücken",
  beine: "Beine",
  schultern: "Schultern",
  arme: "Arme",
  core: "Core",
  ganzkoerper: "Ganzkörper",
  cardio: "Cardio & Sport",
};

export const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  kurzhantel: "Kurzhantel",
  langhantel: "Langhantel",
  maschine: "Maschine",
  bodyweight: "Bodyweight",
  kabelzug: "Kabelzug",
  kettlebell: "Kettlebell",
};

export const GOAL_LABELS: Record<TrainingGoal, string> = {
  muskelaufbau: "Muskelaufbau",
  kraft: "Maximalkraft",
  fettabbau: "Fettabbau & Definition",
  ausdauer: "Kraftausdauer",
  gesundheit: "Fitness & Gesundheit",
};

export const DIFFICULTY_LABELS: Record<
  "anfaenger" | "fortgeschritten" | "profi",
  string
> = {
  anfaenger: "Anfänger",
  fortgeschritten: "Fortgeschritten",
  profi: "Profi",
};

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, "0")}m`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatVolume(volume: number, unit: WeightUnit = "kg"): string {
  if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1).replace(".", ",")} t`;
  }
  return `${Math.round(volume).toLocaleString("de-DE")} ${unit}`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

export function formatFullDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("de-DE", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function generateId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
