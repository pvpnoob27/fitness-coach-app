import type { WorkoutPlan, WorkoutSession } from "@/types";

export const DEFAULT_WORKOUT_PLANS: WorkoutPlan[] = [
  {
    id: "plan-push",
    name: "Push Day — Brust, Schultern & Trizeps",
    description: "Fokus auf Druckübungen für Oberkörperkraft und Muskelaufbau.",
    muscleFocus: ["brust", "schultern", "arme"],
    exerciseIds: [
      "bench-press-barbell",
      "incline-db-press",
      "seated-db-shoulder-press",
      "lateral-raise-db",
      "cable-fly-mid",
      "tricep-pushdown-rope",
    ],
    estimatedMinutes: 55,
    isDefault: true,
  },
  {
    id: "plan-pull",
    name: "Pull Day — Rücken, hintere Schulter & Bizeps",
    description: "Zugübungen für einen starken, breiten Rücken und gesunde Schultern.",
    muscleFocus: ["ruecken", "schultern", "arme"],
    exerciseIds: [
      "pullups-wide",
      "barbell-row",
      "seated-cable-row-close",
      "cable-face-pull",
      "barbell-bicep-curl",
      "hammer-curls-db",
    ],
    estimatedMinutes: 50,
    isDefault: true,
  },
  {
    id: "plan-legs",
    name: "Leg Day — Beine & Core",
    description: "Komplettes Unterkörper-Workout für Quadrizeps, Beinbeuger, Waden und Core.",
    muscleFocus: ["beine", "core"],
    exerciseIds: [
      "barbell-back-squat",
      "romanian-deadlift",
      "bulgarian-split-squat",
      "leg-curl-seated",
      "standing-calf-raise",
      "hanging-leg-raise",
    ],
    estimatedMinutes: 60,
    isDefault: true,
  },
  {
    id: "plan-fullbody-bw",
    name: "Ganzkörper Home & Bodyweight",
    description: "Effektives Training ohne Geräte — ideal für zuhause oder unterwegs.",
    muscleFocus: ["ganzkoerper", "brust", "ruecken", "core"],
    exerciseIds: [
      "pushups-classic",
      "pullups-wide",
      "pike-pushups",
      "diamond-pushups",
      "plank-forearm",
      "burpees",
    ],
    estimatedMinutes: 35,
    isDefault: true,
  },
];

export function createDemoWorkouts(userId: string): WorkoutSession[] {
  const now = new Date();
  const daysAgo = (days: number, hour = 18) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    d.setHours(hour, 15, 0, 0);
    return d.toISOString();
  };

  return [
    {
      id: "demo-w-1",
      userId,
      title: "Push Day — Brust, Schultern & Trizeps",
      planId: "plan-push",
      startedAt: daysAgo(1, 17),
      completedAt: daysAgo(1, 18),
      durationSeconds: 3240,
      notes: "Starke Einheit, Bankdrücken lief sehr flüssig!",
      exercises: [
        {
          id: "de-1",
          exerciseId: "bench-press-barbell",
          exerciseName: "Langhantel-Bankdrücken",
          muscleGroup: "brust",
          sets: [
            { id: "s1", weight: 70, reps: 10, rpe: 7.5, completed: true },
            { id: "s2", weight: 75, reps: 8, rpe: 8.5, completed: true },
            { id: "s3", weight: 75, reps: 8, rpe: 9, completed: true },
          ],
        },
        {
          id: "de-2",
          exerciseId: "incline-db-press",
          exerciseName: "Schrägbankdrücken (Kurzhantel)",
          muscleGroup: "brust",
          sets: [
            { id: "s4", weight: 26, reps: 10, rpe: 8, completed: true },
            { id: "s5", weight: 26, reps: 10, rpe: 8.5, completed: true },
            { id: "s6", weight: 26, reps: 9, rpe: 9, completed: true },
          ],
        },
        {
          id: "de-3",
          exerciseId: "lateral-raise-db",
          exerciseName: "Seitheben (Kurzhantel)",
          muscleGroup: "schultern",
          sets: [
            { id: "s7", weight: 10, reps: 15, rpe: 8, completed: true },
            { id: "s8", weight: 10, reps: 15, rpe: 8.5, completed: true },
            { id: "s9", weight: 10, reps: 14, rpe: 9, completed: true },
          ],
        },
      ],
      totalVolume: 3094,
      totalSets: 9,
    },
    {
      id: "demo-w-2",
      userId,
      title: "Pull Day — Rücken & Bizeps",
      planId: "plan-pull",
      startedAt: daysAgo(3, 18),
      completedAt: daysAgo(3, 19),
      durationSeconds: 2940,
      exercises: [
        {
          id: "de-4",
          exerciseId: "barbell-row",
          exerciseName: "Vorgebeugtes Langhantelrudern",
          muscleGroup: "ruecken",
          sets: [
            { id: "s10", weight: 65, reps: 10, rpe: 8, completed: true },
            { id: "s11", weight: 65, reps: 10, rpe: 8.5, completed: true },
            { id: "s12", weight: 70, reps: 8, rpe: 9, completed: true },
          ],
        },
        {
          id: "de-5",
          exerciseId: "lat-pulldown-wide",
          exerciseName: "Latzug zur Brust",
          muscleGroup: "ruecken",
          sets: [
            { id: "s13", weight: 60, reps: 12, rpe: 8, completed: true },
            { id: "s14", weight: 60, reps: 11, rpe: 8.5, completed: true },
            { id: "s15", weight: 60, reps: 10, rpe: 9, completed: true },
          ],
        },
        {
          id: "de-6",
          exerciseId: "barbell-bicep-curl",
          exerciseName: "Langhantel-Bizepscurls",
          muscleGroup: "arme",
          sets: [
            { id: "s16", weight: 30, reps: 12, rpe: 8, completed: true },
            { id: "s17", weight: 30, reps: 10, rpe: 9, completed: true },
          ],
        },
      ],
      totalVolume: 4500,
      totalSets: 8,
    },
    {
      id: "demo-w-3",
      userId,
      title: "Leg Day — Beine & Core",
      planId: "plan-legs",
      startedAt: daysAgo(6, 16),
      completedAt: daysAgo(6, 17),
      durationSeconds: 3480,
      exercises: [
        {
          id: "de-7",
          exerciseId: "barbell-back-squat",
          exerciseName: "Kniebeugen (Langhantel)",
          muscleGroup: "beine",
          sets: [
            { id: "s18", weight: 90, reps: 8, rpe: 8, completed: true },
            { id: "s19", weight: 95, reps: 6, rpe: 8.5, completed: true },
            { id: "s20", weight: 95, reps: 6, rpe: 9, completed: true },
          ],
        },
        {
          id: "de-8",
          exerciseId: "romanian-deadlift",
          exerciseName: "Rumänisches Kreuzheben (RDL)",
          muscleGroup: "beine",
          sets: [
            { id: "s21", weight: 80, reps: 10, rpe: 8, completed: true },
            { id: "s22", weight: 80, reps: 10, rpe: 8.5, completed: true },
            { id: "s23", weight: 80, reps: 10, rpe: 9, completed: true },
          ],
        },
      ],
      totalVolume: 4260,
      totalSets: 6,
    },
    {
      id: "demo-w-4",
      userId,
      title: "Push Day — Brust & Schultern",
      planId: "plan-push",
      startedAt: daysAgo(9, 18),
      completedAt: daysAgo(9, 19),
      durationSeconds: 3000,
      exercises: [
        {
          id: "de-9",
          exerciseId: "bench-press-barbell",
          exerciseName: "Langhantel-Bankdrücken",
          muscleGroup: "brust",
          sets: [
            { id: "s24", weight: 67.5, reps: 10, rpe: 8, completed: true },
            { id: "s25", weight: 70, reps: 8, rpe: 8.5, completed: true },
            { id: "s26", weight: 70, reps: 8, rpe: 9, completed: true },
          ],
        },
      ],
      totalVolume: 1795,
      totalSets: 3,
    },
    {
      id: "demo-w-5",
      userId,
      title: "Pull Day — Rücken Fokus",
      planId: "plan-pull",
      startedAt: daysAgo(11, 17),
      completedAt: daysAgo(11, 18),
      durationSeconds: 2800,
      exercises: [
        {
          id: "de-10",
          exerciseId: "barbell-row",
          exerciseName: "Vorgebeugtes Langhantelrudern",
          muscleGroup: "ruecken",
          sets: [
            { id: "s27", weight: 60, reps: 10, rpe: 8, completed: true },
            { id: "s28", weight: 60, reps: 10, rpe: 8, completed: true },
            { id: "s29", weight: 65, reps: 8, rpe: 8.5, completed: true },
          ],
        },
      ],
      totalVolume: 1720,
      totalSets: 3,
    },
    {
      id: "demo-w-6",
      userId,
      title: "Leg Day — Kniebeugen & Beinbeuger",
      planId: "plan-legs",
      startedAt: daysAgo(13, 10),
      completedAt: daysAgo(13, 11),
      durationSeconds: 3300,
      exercises: [
        {
          id: "de-11",
          exerciseId: "barbell-back-squat",
          exerciseName: "Kniebeugen (Langhantel)",
          muscleGroup: "beine",
          sets: [
            { id: "s30", weight: 85, reps: 8, rpe: 8, completed: true },
            { id: "s31", weight: 90, reps: 6, rpe: 8.5, completed: true },
            { id: "s32", weight: 90, reps: 6, rpe: 8.5, completed: true },
          ],
        },
      ],
      totalVolume: 1760,
      totalSets: 3,
    },
  ];
}
