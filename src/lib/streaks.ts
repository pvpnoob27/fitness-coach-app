import type { StreakMode, StreakStats, WorkoutExerciseLog, WorkoutSession } from "@/types";
import { formatDuration } from "@/lib/format";

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getStartOfISOWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun, 1=Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function getWeekKey(date: Date): string {
  return toDateKey(getStartOfISOWeek(date));
}

function parseLocalDateOnly(isoDate?: string | null): Date | null {
  if (!isoDate) return null;
  const parts = isoDate.slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function calculateStreakStats(
  workouts: WorkoutSession[],
  weeklyGoal: number,
  mode: StreakMode,
  options?: {
    streakStartOverride?: string | null;
    streakProtectedUntil?: string | null;
  }
): StreakStats {
  const now = new Date();
  const safeWeeklyGoal = Math.max(1, Math.min(7, weeklyGoal || 3));

  const overrideStart = parseLocalDateOnly(options?.streakStartOverride);
  const protectedEnd =
    parseLocalDateOnly(options?.streakProtectedUntil) ??
    new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const hasProtection = Boolean(overrideStart && overrideStart <= protectedEnd);

  const dayCounts = new Map<string, number>();
  const weekCounts = new Map<string, number>();

  let totalVolume = 0;
  for (const w of workouts) {
    totalVolume += w.totalVolume || 0;
    const d = new Date(w.completedAt);
    const dk = toDateKey(d);
    const wk = getWeekKey(d);
    dayCounts.set(dk, (dayCounts.get(dk) ?? 0) + 1);
    weekCounts.set(wk, (weekCounts.get(wk) ?? 0) + 1);
  }

  const currentWeekKey = getWeekKey(now);
  const workoutsThisWeek = weekCounts.get(currentWeekKey) ?? 0;
  const weeklyGoalMet = workoutsThisWeek >= safeWeeklyGoal;

  // Count active days in last 90 days
  let activeDaysLast90 = 0;
  const cursor90 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = 0; i < 90; i++) {
    if (dayCounts.has(toDateKey(cursor90))) activeDaysLast90++;
    cursor90.setDate(cursor90.getDate() - 1);
  }

  if (mode === "daily") {
    const isProtectedDay = (d: Date) =>
      hasProtection && overrideStart !== null && d >= overrideStart && d <= protectedEnd;
    const isDayActive = (d: Date) => dayCounts.has(toDateKey(d)) || isProtectedDay(d);

    // Current daily streak: consecutive days ending today or yesterday
    let currentStreak = 0;
    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!isDayActive(cursor)) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (isDayActive(cursor)) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
      if (currentStreak > 3650) break;
    }

    // Longest daily streak
    const sortedDays = Array.from(dayCounts.keys()).sort();
    let longestStreak = 0;
    let running = 0;
    let prevDate: Date | null = null;
    for (const key of sortedDays) {
      const [y, m, d] = key.split("-").map(Number);
      const curr = new Date(y, m - 1, d);
      if (prevDate) {
        const diffDays = Math.round((curr.getTime() - prevDate.getTime()) / 86400000);
        running = diffDays === 1 ? running + 1 : 1;
      } else {
        running = 1;
      }
      if (running > longestStreak) longestStreak = running;
      prevDate = curr;
    }

    return {
      currentStreak,
      longestStreak: Math.max(longestStreak, currentStreak),
      mode,
      weeklyGoal: safeWeeklyGoal,
      workoutsThisWeek,
      weeklyGoalMet,
      totalWorkouts: workouts.length,
      totalVolume,
      activeDaysLast90,
    };
  }

  // Weekly mode: counts consecutive ISO weeks where workouts >= weeklyGoal (or protected by Streak Savers).
  const overrideWeekStart = overrideStart ? getStartOfISOWeek(overrideStart) : null;
  const protectedWeekEnd = getStartOfISOWeek(protectedEnd);
  const isProtectedWeek = (weekStart: Date) =>
    hasProtection &&
    overrideWeekStart !== null &&
    weekStart >= overrideWeekStart &&
    weekStart <= protectedWeekEnd;
  const isWeekMet = (weekStart: Date) =>
    (weekCounts.get(toDateKey(weekStart)) ?? 0) >= safeWeeklyGoal || isProtectedWeek(weekStart);

  let currentStreak = 0;
  const weekCursor = getStartOfISOWeek(now);
  if (isWeekMet(weekCursor)) {
    currentStreak++;
  }
  weekCursor.setDate(weekCursor.getDate() - 7);
  while (isWeekMet(weekCursor)) {
    currentStreak++;
    weekCursor.setDate(weekCursor.getDate() - 7);
    if (currentStreak > 520) break;
  }

  // Longest weekly streak
  const metWeeks = Array.from(weekCounts.entries())
    .filter(([, count]) => count >= safeWeeklyGoal)
    .map(([wk]) => wk)
    .sort();

  let longestStreak = 0;
  let running = 0;
  let prevWeek: Date | null = null;
  for (const wk of metWeeks) {
    const [y, m, d] = wk.split("-").map(Number);
    const curr = new Date(y, m - 1, d);
    if (prevWeek) {
      const diffDays = Math.round((curr.getTime() - prevWeek.getTime()) / 86400000);
      running = diffDays === 7 ? running + 1 : 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevWeek = curr;
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    mode,
    weeklyGoal: safeWeeklyGoal,
    workoutsThisWeek,
    weeklyGoalMet,
    totalWorkouts: workouts.length,
    totalVolume,
    activeDaysLast90,
  };
}

export interface HeatmapCell {
  dateKey: string;
  date: Date;
  count: number;
  volume: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export function buildActivityHeatmap(
  workouts: WorkoutSession[],
  weeks = 16
): HeatmapCell[][] {
  const map = new Map<string, { count: number; volume: number }>();
  for (const w of workouts) {
    const dk = toDateKey(new Date(w.completedAt));
    const existing = map.get(dk) ?? { count: 0, volume: 0 };
    existing.count += 1;
    existing.volume += w.totalVolume || 0;
    map.set(dk, existing);
  }

  const today = new Date();
  const currentWeekStart = getStartOfISOWeek(today);
  const start = new Date(currentWeekStart);
  start.setDate(start.getDate() - (weeks - 1) * 7);

  const columns: HeatmapCell[][] = [];
  const cursor = new Date(start);

  for (let w = 0; w < weeks; w++) {
    const col: HeatmapCell[] = [];
    for (let d = 0; d < 7; d++) {
      const dk = toDateKey(cursor);
      const entry = map.get(dk);
      const count = entry?.count ?? 0;
      const volume = entry?.volume ?? 0;
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (count > 0) {
        if (volume >= 8000 || count >= 2) level = 4;
        else if (volume >= 4500) level = 3;
        else if (volume >= 1800) level = 2;
        else level = 1;
      }
      col.push({
        dateKey: dk,
        date: new Date(cursor),
        count,
        volume,
        level,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    columns.push(col);
  }

  return columns;
}

export interface LastPerformance {
  date: string;
  setsCount: number;
  bestWeight: number;
  bestReps: number;
  summary: string;
  lastNote?: string;
  sets: WorkoutExerciseLog["sets"];
}

export function getLastExercisePerformance(
  workouts: WorkoutSession[],
  exerciseId: string,
  unit: "kg" | "lbs" = "kg"
): LastPerformance | null {
  const sorted = [...workouts].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  // Also find the most recent non-empty note for this exercise
  let latestNote: string | undefined;
  for (const session of sorted) {
    const match = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (match?.notes && match.notes.trim()) {
      latestNote = match.notes.trim();
      break;
    }
  }

  for (const session of sorted) {
    const match = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (match) {
      const completedSets = match.sets.filter((s) => s.completed);
      if (completedSets.length === 0) continue;

      let bestWeight = 0;
      let bestReps = 0;
      let totalDistance = 0;
      let totalDuration = 0;
      for (const s of completedSets) {
        if (s.weight > bestWeight || (s.weight === bestWeight && s.reps > bestReps)) {
          bestWeight = s.weight;
          bestReps = s.reps;
        }
        if (s.distance && s.distance > 0) totalDistance += s.distance;
        if (s.durationSeconds && s.durationSeconds > 0) totalDuration += s.durationSeconds;
      }

      let summary: string;
      if (bestWeight > 0) {
        summary = `${completedSets.length}×${bestReps} @ ${bestWeight} ${unit}`;
      } else if (totalDistance > 0 || totalDuration > 0) {
        const parts: string[] = [];
        if (totalDistance > 0) parts.push(`${Math.round(totalDistance * 100) / 100} km`);
        if (totalDuration > 0) parts.push(formatDuration(totalDuration));
        summary = parts.join(" · ");
      } else {
        summary = `${completedSets.length}×${bestReps} Wdh.`;
      }

      return {
        date: session.completedAt,
        setsCount: completedSets.length,
        bestWeight,
        bestReps,
        summary,
        lastNote: latestNote,
        sets: completedSets,
      };
    }
  }

  return null;
}

export function getPersonalBestWeight(
  workouts: WorkoutSession[],
  exerciseId: string
): number {
  let max = 0;
  for (const session of workouts) {
    for (const ex of session.exercises) {
      if (ex.exerciseId === exerciseId) {
        for (const s of ex.sets) {
          if (s.completed && s.weight > max) {
            max = s.weight;
          }
        }
      }
    }
  }
  return max;
}
