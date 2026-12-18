"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type {
  ActiveWorkoutDraft,
  Exercise,
  StreakStats,
  ThemeId,
  ToastMessage,
  UserProfile,
  WorkoutPlan,
  WorkoutSession,
} from "@/types";
import { DEFAULT_EXERCISES } from "@/data/exercises";
import { DEFAULT_WORKOUT_PLANS, createDemoWorkouts } from "@/data/plans";
import { DEFAULT_THEME, isValidTheme } from "@/lib/themes";
import { calculateStreakStats, getPersonalBestWeight } from "@/lib/streaks";
import { generateId } from "@/lib/format";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

const STORAGE_KEYS = {
  THEME: "pulsecoach_theme",
  LOCAL_USERS: "pulsecoach_local_users",
  LOCAL_ACTIVE_USER: "pulsecoach_local_active_user",
  WORKOUTS_PREFIX: "pulsecoach_workouts_",
  CUSTOM_EXERCISES_PREFIX: "pulsecoach_custom_exercises_",
  PLANS_PREFIX: "pulsecoach_plans_",
  DRAFT_PREFIX: "pulsecoach_draft_",
};

interface LocalStoredUser {
  profile: UserProfile;
  passwordHash: string;
}

interface AppContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  supabaseEnabled: boolean;
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  exercises: Exercise[];
  customExercises: Exercise[];
  workouts: WorkoutSession[];
  plans: WorkoutPlan[];
  activeDraft: ActiveWorkoutDraft | null;
  setActiveDraft: React.Dispatch<React.SetStateAction<ActiveWorkoutDraft | null>>;
  streakStats: StreakStats;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signInWithOAuth: (provider: "google" | "github") => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  addCustomExercise: (exercise: Omit<Exercise, "id" | "isCustom" | "userId">) => Promise<Exercise>;
  deleteCustomExercise: (exerciseId: string) => Promise<void>;
  saveWorkoutSession: (session: Omit<WorkoutSession, "id" | "userId">) => Promise<WorkoutSession>;
  deleteWorkoutSession: (sessionId: string) => Promise<void>;
  addWorkoutPlan: (plan: Omit<WorkoutPlan, "id" | "userId" | "isDefault">) => Promise<WorkoutPlan>;
  deleteWorkoutPlan: (planId: string) => Promise<void>;
  loadDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return String(hash);
}

function createDefaultProfile(id: string, email: string, displayName: string, theme: ThemeId): UserProfile {
  return {
    id,
    email,
    displayName: displayName.trim() || email.split("@")[0] || "Athlet",
    goal: "muskelaufbau",
    weeklyGoal: 3,
    streakMode: "weekly",
    weightUnit: "kg",
    defaultRestSeconds: 90,
    autoStartRestTimer: true,
    theme,
    bodyWeightKg: null,
    heightCm: null,
    age: null,
    createdAt: new Date().toISOString(),
  };
}

function safeReadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJSON(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const supabaseEnabled = isSupabaseConfigured();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [customPlans, setCustomPlans] = useState<WorkoutPlan[]>([]);
  const [activeDraft, setActiveDraft] = useState<ActiveWorkoutDraft | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = generateId("toast");
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Apply theme to HTML attribute
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
    }
  }, [theme]);

  const loadUserData = useCallback(
    async (profile: UserProfile) => {
      // 1. Load local fallback immediately for instant UX
      const localWorkouts = safeReadJSON<WorkoutSession[]>(
        `${STORAGE_KEYS.WORKOUTS_PREFIX}${profile.id}`,
        []
      );
      const localCustomEx = safeReadJSON<Exercise[]>(
        `${STORAGE_KEYS.CUSTOM_EXERCISES_PREFIX}${profile.id}`,
        []
      );
      const localPlans = safeReadJSON<WorkoutPlan[]>(
        `${STORAGE_KEYS.PLANS_PREFIX}${profile.id}`,
        []
      );
      const localDraft = safeReadJSON<ActiveWorkoutDraft | null>(
        `${STORAGE_KEYS.DRAFT_PREFIX}${profile.id}`,
        null
      );

      setWorkouts(localWorkouts);
      setCustomExercises(localCustomEx);
      setCustomPlans(localPlans);
      setActiveDraft(localDraft);

      if (isValidTheme(profile.theme)) {
        setThemeState(profile.theme);
      }

      // 2. If Supabase is configured, hydrate from Postgres
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      try {
        const [{ data: dbWorkouts }, { data: dbCustomEx }, { data: dbPlans }] = await Promise.all([
          supabase
            .from("workouts")
            .select("*")
            .eq("user_id", profile.id)
            .order("completed_at", { ascending: false }),
          supabase
            .from("custom_exercises")
            .select("*")
            .eq("user_id", profile.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("workout_plans")
            .select("*")
            .eq("user_id", profile.id)
            .order("created_at", { ascending: false }),
        ]);

        if (dbWorkouts) {
          const mapped: WorkoutSession[] = dbWorkouts.map((row) => ({
            id: row.id,
            userId: row.user_id,
            title: row.title,
            planId: row.plan_id,
            startedAt: row.started_at,
            completedAt: row.completed_at,
            durationSeconds: row.duration_seconds,
            notes: row.notes ?? undefined,
            exercises: row.exercises ?? [],
            totalVolume: Number(row.total_volume ?? 0),
            totalSets: Number(row.total_sets ?? 0),
          }));
          setWorkouts(mapped);
          safeWriteJSON(`${STORAGE_KEYS.WORKOUTS_PREFIX}${profile.id}`, mapped);
        }

        if (dbCustomEx) {
          const mappedEx: Exercise[] = dbCustomEx.map((row) => ({
            id: row.id,
            userId: row.user_id,
            name: row.name,
            muscleGroup: row.muscle_group,
            secondaryMuscles: row.secondary_muscles ?? [],
            equipment: row.equipment,
            difficulty: row.difficulty ?? "anfaenger",
            instructions: row.instructions ?? [],
            tips: row.tips ?? "",
            isCustom: true,
          }));
          setCustomExercises(mappedEx);
          safeWriteJSON(`${STORAGE_KEYS.CUSTOM_EXERCISES_PREFIX}${profile.id}`, mappedEx);
        }

        if (dbPlans) {
          const mappedPlans: WorkoutPlan[] = dbPlans.map((row) => ({
            id: row.id,
            userId: row.user_id,
            name: row.name,
            description: row.description ?? "",
            muscleFocus: row.muscle_focus ?? [],
            exerciseIds: row.exercise_ids ?? [],
            estimatedMinutes: row.estimated_minutes ?? 45,
          }));
          setCustomPlans(mappedPlans);
          safeWriteJSON(`${STORAGE_KEYS.PLANS_PREFIX}${profile.id}`, mappedPlans);
        }
      } catch {
        // Keep local fallback seamlessly
      }
    },
    []
  );

  // Initial bootstrap: theme + auth session
  useEffect(() => {
    const savedTheme = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEYS.THEME) : null;
    const initialTheme: ThemeId = isValidTheme(savedTheme) ? savedTheme : DEFAULT_THEME;
    setThemeState(initialTheme);

    const initAuth = async () => {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        try {
          const { data } = await supabase.auth.getUser();
          if (data.user) {
            const { data: prof } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", data.user.id)
              .single();

            const profile: UserProfile = prof
              ? {
                  id: prof.id,
                  email: prof.email,
                  displayName: prof.display_name,
                  goal: prof.goal,
                  weeklyGoal: prof.weekly_goal,
                  streakMode: prof.streak_mode,
                  weightUnit: prof.weight_unit,
                  defaultRestSeconds: prof.default_rest_seconds,
                  autoStartRestTimer: prof.auto_start_rest_timer,
                  theme: isValidTheme(prof.theme) ? prof.theme : initialTheme,
                  bodyWeightKg: prof.body_weight_kg,
                  heightCm: prof.height_cm,
                  age: prof.age,
                  createdAt: prof.created_at,
                }
              : createDefaultProfile(
                  data.user.id,
                  data.user.email ?? "",
                  (data.user.user_metadata?.display_name as string) ?? "Athlet",
                  initialTheme
                );
            setUser(profile);
            await loadUserData(profile);
          }
        } catch {
          // Fall back to unauthenticated state
        } finally {
          setAuthLoading(false);
        }
        return;
      }

      // Local mode: restore active local user or auto-create a Guest Athlete so the app works immediately
      const users = safeReadJSON<LocalStoredUser[]>(STORAGE_KEYS.LOCAL_USERS, []);
      const activeId = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEYS.LOCAL_ACTIVE_USER) : null;
      const found = users.find((u) => u.profile.id === activeId);

      if (found) {
        setUser(found.profile);
        await loadUserData(found.profile);
      } else if (users.length === 0) {
        const guestProfile = createDefaultProfile(
          "local-guest-athlete",
          "coach@pulsecoach.local",
          "Athlet",
          initialTheme
        );
        const stored: LocalStoredUser = {
          profile: guestProfile,
          passwordHash: simpleHash("demo1234"),
        };
        safeWriteJSON(STORAGE_KEYS.LOCAL_USERS, [stored]);
        window.localStorage.setItem(STORAGE_KEYS.LOCAL_ACTIVE_USER, guestProfile.id);
        setUser(guestProfile);
        await loadUserData(guestProfile);
      }
      setAuthLoading(false);
    };

    initAuth();
  }, [loadUserData]);

  // Persist active draft whenever it changes
  useEffect(() => {
    if (!user) return;
    if (activeDraft) {
      safeWriteJSON(`${STORAGE_KEYS.DRAFT_PREFIX}${user.id}`, activeDraft);
    } else if (typeof window !== "undefined") {
      window.localStorage.removeItem(`${STORAGE_KEYS.DRAFT_PREFIX}${user.id}`);
    }
  }, [activeDraft, user]);

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) return;
      const updated: UserProfile = { ...user, ...patch };
      setUser(updated);

      if (patch.theme && isValidTheme(patch.theme)) {
        setThemeState(patch.theme);
      }

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase
          .from("profiles")
          .upsert({
            id: updated.id,
            email: updated.email,
            display_name: updated.displayName,
            goal: updated.goal,
            weekly_goal: updated.weeklyGoal,
            streak_mode: updated.streakMode,
            weight_unit: updated.weightUnit,
            default_rest_seconds: updated.defaultRestSeconds,
            auto_start_rest_timer: updated.autoStartRestTimer,
            theme: updated.theme,
            body_weight_kg: updated.bodyWeightKg ?? null,
            height_cm: updated.heightCm ?? null,
            age: updated.age ?? null,
            updated_at: new Date().toISOString(),
          });
      } else {
        const users = safeReadJSON<LocalStoredUser[]>(STORAGE_KEYS.LOCAL_USERS, []);
        const nextUsers = users.map((u) =>
          u.profile.id === updated.id ? { ...u, profile: updated } : u
        );
        safeWriteJSON(STORAGE_KEYS.LOCAL_USERS, nextUsers);
      }
    },
    [user]
  );

  const setTheme = useCallback(
    (nextTheme: ThemeId) => {
      setThemeState(nextTheme);
      if (user) {
        void updateProfile({ theme: nextTheme });
      }
    },
    [user, updateProfile]
  );

  const signUp = useCallback(
    async (email: string, password: string, displayName: string): Promise<{ error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password || password.length < 6) {
        return { error: "Bitte gültige E-Mail und Passwort (mind. 6 Zeichen) eingeben." };
      }

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { display_name: displayName.trim() || cleanEmail.split("@")[0] },
          },
        });
        if (error) return { error: error.message };
        if (data.user) {
          const profile = createDefaultProfile(data.user.id, cleanEmail, displayName, theme);
          setUser(profile);
          await loadUserData(profile);
          pushToast({ title: "Konto erstellt", description: `Willkommen, ${profile.displayName}!`, type: "success" });
        }
        return {};
      }

      // Local auth fallback
      const users = safeReadJSON<LocalStoredUser[]>(STORAGE_KEYS.LOCAL_USERS, []);
      if (users.some((u) => u.profile.email.toLowerCase() === cleanEmail)) {
        return { error: "Ein Konto mit dieser E-Mail existiert bereits." };
      }

      const profile = createDefaultProfile(generateId("user"), cleanEmail, displayName, theme);
      const nextUsers = [...users, { profile, passwordHash: simpleHash(password) }];
      safeWriteJSON(STORAGE_KEYS.LOCAL_USERS, nextUsers);
      window.localStorage.setItem(STORAGE_KEYS.LOCAL_ACTIVE_USER, profile.id);
      setUser(profile);
      await loadUserData(profile);
      pushToast({ title: "Konto erstellt", description: `Willkommen bei PulseCoach, ${profile.displayName}!`, type: "success" });
      return {};
    },
    [loadUserData, pushToast, theme]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) return { error: error.message };
        if (data.user) {
          const { data: prof } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", data.user.id)
            .single();
          const profile: UserProfile = prof
            ? {
                id: prof.id,
                email: prof.email,
                displayName: prof.display_name,
                goal: prof.goal,
                weeklyGoal: prof.weekly_goal,
                streakMode: prof.streak_mode,
                weightUnit: prof.weight_unit,
                defaultRestSeconds: prof.default_rest_seconds,
                autoStartRestTimer: prof.auto_start_rest_timer,
                theme: isValidTheme(prof.theme) ? prof.theme : theme,
                bodyWeightKg: prof.body_weight_kg,
                heightCm: prof.height_cm,
                age: prof.age,
                createdAt: prof.created_at,
              }
            : createDefaultProfile(data.user.id, cleanEmail, cleanEmail.split("@")[0], theme);
          setUser(profile);
          await loadUserData(profile);
          pushToast({ title: "Erfolgreich angemeldet", description: `Schön dich zu sehen, ${profile.displayName}!`, type: "success" });
        }
        return {};
      }

      const users = safeReadJSON<LocalStoredUser[]>(STORAGE_KEYS.LOCAL_USERS, []);
      const match = users.find(
        (u) => u.profile.email.toLowerCase() === cleanEmail && u.passwordHash === simpleHash(password)
      );
      if (!match) {
        return { error: "E-Mail oder Passwort nicht korrekt." };
      }

      window.localStorage.setItem(STORAGE_KEYS.LOCAL_ACTIVE_USER, match.profile.id);
      setUser(match.profile);
      await loadUserData(match.profile);
      pushToast({ title: "Erfolgreich angemeldet", description: `Willkommen zurück, ${match.profile.displayName}!`, type: "success" });
      return {};
    },
    [loadUserData, pushToast, theme]
  );

  const signInWithOAuth = useCallback(
    async (provider: "google" | "github"): Promise<{ error?: string }> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return {
          error:
            "OAuth benötigt konfigurierte Supabase-Zugangsdaten in .env.local (siehe README.md).",
        };
      }
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
      const redirectTo = `${window.location.origin}${basePath}/auth/callback/`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo },
      });
      if (error) return { error: error.message };
      return {};
    },
    []
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    } else if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEYS.LOCAL_ACTIVE_USER);
    }
    setUser(null);
    setWorkouts([]);
    setCustomExercises([]);
    setCustomPlans([]);
    setActiveDraft(null);
    pushToast({ title: "Abgemeldet", description: "Bis zur nächsten Einheit!", type: "info" });
  }, [pushToast]);

  const addCustomExercise = useCallback(
    async (input: Omit<Exercise, "id" | "isCustom" | "userId">): Promise<Exercise> => {
      const newEx: Exercise = {
        ...input,
        id: generateId("ex"),
        isCustom: true,
        userId: user?.id,
      };
      const next = [newEx, ...customExercises];
      setCustomExercises(next);
      if (user) {
        safeWriteJSON(`${STORAGE_KEYS.CUSTOM_EXERCISES_PREFIX}${user.id}`, next);
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          await supabase.from("custom_exercises").insert({
            id: newEx.id,
            user_id: user.id,
            name: newEx.name,
            muscle_group: newEx.muscleGroup,
            secondary_muscles: newEx.secondaryMuscles,
            equipment: newEx.equipment,
            difficulty: newEx.difficulty,
            instructions: newEx.instructions,
            tips: newEx.tips,
          });
        }
      }
      pushToast({ title: "Übung erstellt", description: newEx.name, type: "success" });
      return newEx;
    },
    [customExercises, pushToast, user]
  );

  const deleteCustomExercise = useCallback(
    async (exerciseId: string) => {
      const next = customExercises.filter((e) => e.id !== exerciseId);
      setCustomExercises(next);
      if (user) {
        safeWriteJSON(`${STORAGE_KEYS.CUSTOM_EXERCISES_PREFIX}${user.id}`, next);
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          await supabase.from("custom_exercises").delete().eq("id", exerciseId).eq("user_id", user.id);
        }
      }
      pushToast({ title: "Übung entfernt", type: "info" });
    },
    [customExercises, pushToast, user]
  );

  const saveWorkoutSession = useCallback(
    async (input: Omit<WorkoutSession, "id" | "userId">): Promise<WorkoutSession> => {
      const userId = user?.id ?? "local-guest-athlete";

      // Check for new weight PRs across exercises
      let prCount = 0;
      const enrichedExercises = input.exercises.map((ex) => {
        const prevBest = getPersonalBestWeight(workouts, ex.exerciseId);
        let sessionBest = prevBest;
        const enrichedSets = ex.sets.map((s) => {
          if (s.completed && s.weight > 0 && prevBest > 0 && s.weight > sessionBest) {
            sessionBest = s.weight;
            prCount++;
            return { ...s, isPR: true };
          }
          return s;
        });
        return { ...ex, sets: enrichedSets };
      });

      const session: WorkoutSession = {
        ...input,
        exercises: enrichedExercises,
        id: generateId("workout"),
        userId,
      };

      const next = [session, ...workouts];
      setWorkouts(next);
      setActiveDraft(null);
      safeWriteJSON(`${STORAGE_KEYS.WORKOUTS_PREFIX}${userId}`, next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && user) {
        await supabase.from("workouts").insert({
          id: session.id,
          user_id: user.id,
          title: session.title,
          plan_id: session.planId ?? null,
          started_at: session.startedAt,
          completed_at: session.completedAt,
          duration_seconds: session.durationSeconds,
          notes: session.notes ?? null,
          exercises: session.exercises,
          total_volume: session.totalVolume,
          total_sets: session.totalSets,
        });
      }

      if (prCount > 0) {
        pushToast({
          title: `Neuer Rekord! (${prCount} PR${prCount > 1 ? "s" : ""})`,
          description: `${session.title} erfolgreich gespeichert.`,
          type: "pr",
        });
      } else {
        pushToast({
          title: "Workout gespeichert!",
          description: `${session.totalSets} Sätze · ${Math.round(session.totalVolume).toLocaleString("de-DE")} ${user?.weightUnit ?? "kg"} Volumen`,
          type: "success",
        });
      }

      return session;
    },
    [pushToast, user, workouts]
  );

  const deleteWorkoutSession = useCallback(
    async (sessionId: string) => {
      const next = workouts.filter((w) => w.id !== sessionId);
      setWorkouts(next);
      if (user) {
        safeWriteJSON(`${STORAGE_KEYS.WORKOUTS_PREFIX}${user.id}`, next);
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          await supabase.from("workouts").delete().eq("id", sessionId).eq("user_id", user.id);
        }
      }
      pushToast({ title: "Workout gelöscht", type: "info" });
    },
    [pushToast, user, workouts]
  );

  const addWorkoutPlan = useCallback(
    async (input: Omit<WorkoutPlan, "id" | "userId" | "isDefault">): Promise<WorkoutPlan> => {
      const plan: WorkoutPlan = {
        ...input,
        id: generateId("plan"),
        userId: user?.id,
        isDefault: false,
      };
      const next = [plan, ...customPlans];
      setCustomPlans(next);
      if (user) {
        safeWriteJSON(`${STORAGE_KEYS.PLANS_PREFIX}${user.id}`, next);
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          await supabase.from("workout_plans").insert({
            id: plan.id,
            user_id: user.id,
            name: plan.name,
            description: plan.description,
            muscle_focus: plan.muscleFocus,
            exercise_ids: plan.exerciseIds,
            estimated_minutes: plan.estimatedMinutes,
          });
        }
      }
      pushToast({ title: "Trainingsplan gespeichert", description: plan.name, type: "success" });
      return plan;
    },
    [customPlans, pushToast, user]
  );

  const deleteWorkoutPlan = useCallback(
    async (planId: string) => {
      const next = customPlans.filter((p) => p.id !== planId);
      setCustomPlans(next);
      if (user) {
        safeWriteJSON(`${STORAGE_KEYS.PLANS_PREFIX}${user.id}`, next);
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          await supabase.from("workout_plans").delete().eq("id", planId).eq("user_id", user.id);
        }
      }
      pushToast({ title: "Trainingsplan gelöscht", type: "info" });
    },
    [customPlans, pushToast, user]
  );

  const loadDemoData = useCallback(() => {
    const userId = user?.id ?? "local-guest-athlete";
    const demos = createDemoWorkouts(userId);
    const merged = [...demos, ...workouts.filter((w) => !w.id.startsWith("demo-w-"))];
    setWorkouts(merged);
    safeWriteJSON(`${STORAGE_KEYS.WORKOUTS_PREFIX}${userId}`, merged);
    pushToast({
      title: "Demo-Workouts geladen",
      description: "6 Beispiel-Workouts der letzten 2 Wochen hinzugefügt.",
      type: "success",
    });
  }, [pushToast, user, workouts]);

  const exercises = useMemo(
    () => [...customExercises, ...DEFAULT_EXERCISES],
    [customExercises]
  );

  const plans = useMemo(
    () => [...customPlans, ...DEFAULT_WORKOUT_PLANS],
    [customPlans]
  );

  const streakStats = useMemo(
    () =>
      calculateStreakStats(
        workouts,
        user?.weeklyGoal ?? 3,
        user?.streakMode ?? "weekly"
      ),
    [workouts, user?.weeklyGoal, user?.streakMode]
  );

  const value: AppContextValue = {
    user,
    authLoading,
    supabaseEnabled,
    theme,
    setTheme,
    exercises,
    customExercises,
    workouts,
    plans,
    activeDraft,
    setActiveDraft,
    streakStats,
    toasts,
    pushToast,
    dismissToast,
    signUp,
    signIn,
    signInWithOAuth,
    signOut,
    updateProfile,
    addCustomExercise,
    deleteCustomExercise,
    saveWorkoutSession,
    deleteWorkoutSession,
    addWorkoutPlan,
    deleteWorkoutPlan,
    loadDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
