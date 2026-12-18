import type { WorkoutSession } from "@/types";

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatCsvDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatCsvDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const parts: string[] = [];
  if (hrs > 0) parts.push(`${hrs} ${hrs === 1 ? "hour" : "hours"}`);
  if (mins > 0) parts.push(`${mins} ${mins === 1 ? "minute" : "minutes"}`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs} ${secs === 1 ? "second" : "seconds"}`);
  return parts.join(" ");
}

/**
 * Generates an RFC-4180 CSV backup matching the German fitness-app format
 * (100% round-trip compatible with parseWorkoutCSV).
 */
export function buildWorkoutsCSV(workouts: WorkoutSession[]): string {
  const header = [
    "Datum",
    "Dauer",
    "Trainingsname",
    "Übungsname",
    "Satzanordnung",
    "Gewicht",
    "Wdh.",
    "Distanz",
    "Sekunden",
    "RPE",
    "Notizen",
  ];

  const sorted = [...workouts].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );

  const lines: string[] = [header.join(",")];

  for (const session of sorted) {
    const dateStr = formatCsvDate(session.startedAt || session.completedAt);
    const durStr = formatCsvDuration(session.durationSeconds);

    for (const ex of session.exercises) {
      ex.sets.forEach((s, idx) => {
        if (!s.completed) return;
        const row = [
          dateStr,
          durStr,
          session.title,
          ex.exerciseName,
          idx,
          s.weight ?? 0,
          s.reps ?? 0,
          s.distance ?? 0,
          s.durationSeconds ?? 0,
          s.rpe ?? "",
          idx === 0 ? (ex.notes ?? "") : "",
        ];
        lines.push(row.map(escapeCsvCell).join(","));
      });
    }
  }

  // UTF-8 BOM for clean Excel / Apple Numbers compatibility with German umlauts
  return `\uFEFF${lines.join("\n")}`;
}

export function downloadWorkoutsCSV(workouts: WorkoutSession[]): void {
  const csv = buildWorkoutsCSV(workouts);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const today = new Date().toISOString().slice(0, 10);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pulsecoach_workouts_${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
