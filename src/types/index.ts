export type ThemeId = "dark-carbon" | "clean-light" | "cyber-synth" | "forest-focus";

export type WeightUnit = "kg" | "lbs";

export type StreakMode = "weekly" | "daily";

export type MuscleGroup =
  | "brust"
  | "ruecken"
  | "beine"
  | "schultern"
  | "arme"
  | "core"
  | "ganzkoerper";

export type EquipmentType =
  | "kurzhantel"
  | "langhantel"
  | "maschine"
  | "bodyweight"
  | "kabelzug"
  | "kettlebell";

export type TrainingGoal =
  | "muskelaufbau"
  | "kraft"
  | "fettabbau"
  | "ausdauer"
  | "gesundheit";

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  goal: TrainingGoal;
  weeklyGoal: number; // e.g., 3 workouts per week
  streakMode: StreakMode;
  weightUnit: WeightUnit;
  defaultRestSeconds: number;
  autoStartRestTimer: boolean;
  theme: ThemeId;
  bodyWeightKg?: number | null;
  heightCm?: number | null;
  age?: number | null;
  createdAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: EquipmentType;
  difficulty: "anfaenger" | "fortgeschritten" | "profi";
  instructions: string[];
  tips: string;
  isCustom?: boolean;
  userId?: string;
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  rpe?: number | null; // 6 - 10
  completed: boolean;
  isPR?: boolean;
}

export interface WorkoutExerciseLog {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  notes?: string;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  userId: string;
  title: string;
  planId?: string | null;
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  notes?: string;
  exercises: WorkoutExerciseLog[];
  totalVolume: number;
  totalSets: number;
}

export interface WorkoutPlan {
  id: string;
  userId?: string;
  name: string;
  description: string;
  muscleFocus: MuscleGroup[];
  exerciseIds: string[];
  estimatedMinutes: number;
  isDefault?: boolean;
}

export interface ActiveWorkoutDraft {
  title: string;
  planId?: string | null;
  startedAt: string;
  notes: string;
  exercises: WorkoutExerciseLog[];
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  mode: StreakMode;
  weeklyGoal: number;
  workoutsThisWeek: number;
  weeklyGoalMet: boolean;
  totalWorkouts: number;
  totalVolume: number;
  activeDaysLast90: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: "success" | "info" | "warning" | "pr";
}
