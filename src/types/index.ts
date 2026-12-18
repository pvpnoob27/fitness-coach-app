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
  | "ganzkoerper"
  | "cardio";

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

export type SetType = "normal" | "warmup" | "superset" | "dropset" | "failure";

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  username?: string;
  bio?: string;
  avatarUrl?: string | null;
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
  streakStartOverride?: string | null;
  streakProtectedUntil?: string | null;
  isAdmin?: boolean;
  createdAt: string;
}

export interface FriendProfile {
  id: string;
  displayName: string;
  username: string;
  avatarUrl?: string | null;
  goal: TrainingGoal;
  bio?: string;
}

export interface Friendship {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
  otherUser: FriendProfile;
}

export interface PostExerciseSummary {
  name: string;
  muscleGroup: MuscleGroup;
  setsCount: number;
  bestSet: string;
}

export interface PostComment {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface WorkoutPost {
  id: string;
  userId: string;
  workoutId?: string | null;
  authorName: string;
  authorUsername?: string;
  authorAvatarUrl?: string | null;
  title: string;
  caption: string;
  photoUrl?: string | null;
  durationSeconds: number;
  totalVolume: number;
  totalSets: number;
  prCount: number;
  exercisesSummary: PostExerciseSummary[];
  visibility: "friends" | "public";
  createdAt: string;
  likesCount: number;
  likedByMe: boolean;
  comments: PostComment[];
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
  setType?: SetType;
  distance?: number | null; // km (for cardio/carries)
  durationSeconds?: number | null; // seconds (for timed/cardio sets)
  completed: boolean;
  isPR?: boolean;
}

export interface WorkoutExerciseLog {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  trackingMode?: "strength" | "cardio";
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
  photoUrl?: string | null;
  stravaActivityId?: number | null;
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
