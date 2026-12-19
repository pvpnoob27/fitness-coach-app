"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type {
  ActiveWorkoutDraft,
  Exercise,
  FriendProfile,
  Friendship,
  PostComment,
  PostExerciseSummary,
  StreakStats,
  ThemeId,
  ToastMessage,
  UserProfile,
  WorkoutPlan,
  WorkoutPost,
  WorkoutSession,
} from "@/types";
import { DEFAULT_EXERCISES } from "@/data/exercises";
import { DEFAULT_WORKOUT_PLANS, createDemoWorkouts } from "@/data/plans";
import { DEMO_ATHLETES, createDemoFeedPosts } from "@/data/social";
import { DEFAULT_THEME, isValidTheme } from "@/lib/themes";
import { calculateStreakStats, getPersonalBestWeight } from "@/lib/streaks";
import { generateId } from "@/lib/format";
import { deleteWorkoutPhotoByUrl } from "@/lib/workoutPhoto";
import {
  INITIAL_STRAVA_STATUS,
  disconnectStravaAccount,
  fetchStravaStatus,
  publishSessionToStrava,
  updateStravaAutoPostSetting,
  type StravaStatus,
} from "@/lib/strava";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

const STORAGE_KEYS = {
  THEME: "pulsecoach_theme",
  LOCAL_USERS: "pulsecoach_local_users",
  LOCAL_ACTIVE_USER: "pulsecoach_local_active_user",
  WORKOUTS_PREFIX: "pulsecoach_workouts_",
  CUSTOM_EXERCISES_PREFIX: "pulsecoach_custom_exercises_",
  PLANS_PREFIX: "pulsecoach_plans_",
  HIDDEN_PLANS_PREFIX: "pulsecoach_hidden_plans_",
  DRAFT_PREFIX: "pulsecoach_draft_",
  FRIENDS_PREFIX: "pulsecoach_friends_",
  POSTS_PREFIX: "pulsecoach_posts_",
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
  saveWorkoutSession: (
    session: Omit<WorkoutSession, "id" | "userId">,
    shareOptions?: {
      shareToFeed: boolean;
      caption?: string;
      visibility?: "friends" | "public";
      photoUrl?: string | null;
      postToStrava?: boolean;
    }
  ) => Promise<WorkoutSession>;
  importWorkoutSessions: (
    sessions: Omit<WorkoutSession, "id" | "userId">[],
    newCustomExercises?: Omit<Exercise, "id" | "isCustom" | "userId">[]
  ) => Promise<{ importedWorkouts: number; importedExercises: number }>;
  deleteWorkoutSession: (sessionId: string) => Promise<void>;
  addWorkoutPlan: (plan: Omit<WorkoutPlan, "id" | "userId" | "isDefault">) => Promise<WorkoutPlan>;
  updateWorkoutPlan: (
    planId: string,
    patch: Omit<WorkoutPlan, "id" | "userId" | "isDefault">
  ) => Promise<void>;
  deleteWorkoutPlan: (planId: string) => Promise<void>;
  restoreDefaultPlans: () => void;
  hasHiddenDefaultPlans: boolean;
  loadDemoData: () => void;
  // Social / Friends & Feed
  friendships: Friendship[];
  feedPosts: WorkoutPost[];
  socialLoading: boolean;
  refreshSocial: () => Promise<void>;
  searchUsers: (query: string) => Promise<FriendProfile[]>;
  sendFriendRequest: (target: FriendProfile) => Promise<void>;
  respondFriendRequest: (friendshipId: string, accept: boolean) => Promise<void>;
  removeFriend: (friendshipId: string) => Promise<void>;
  createWorkoutPost: (
    session: WorkoutSession,
    caption?: string,
    visibility?: "friends" | "public",
    photoUrl?: string | null
  ) => Promise<void>;
  toggleLikePost: (postId: string) => Promise<void>;
  addPostComment: (postId: string, content: string) => Promise<void>;
  deleteWorkoutPost: (postId: string) => Promise<void>;
  // Strava Integration
  stravaStatus: StravaStatus;
  refreshStravaStatus: () => Promise<void>;
  setStravaAutoPost: (autoPost: boolean) => Promise<void>;
  disconnectStrava: () => Promise<void>;
  publishWorkoutToStrava: (session: WorkoutSession) => Promise<boolean>;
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

function makeDefaultUsername(displayName: string, id: string): string {
  const clean = displayName
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 14);
  const suffix = id.replace(/[^a-z0-9]/gi, "").slice(0, 4).toLowerCase() || "1001";
  return `${clean || "athlet"}_${suffix}`;
}

function createDefaultProfile(
  id: string,
  email: string,
  displayName: string,
  theme: ThemeId
): UserProfile {
  const name = displayName.trim() || email.split("@")[0] || "Athlet";
  return {
    id,
    email,
    displayName: name,
    username: makeDefaultUsername(name, id),
    bio: "",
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

function buildExercisesSummary(session: WorkoutSession, unit: "kg" | "lbs"): PostExerciseSummary[] {
  return session.exercises.slice(0, 4).map((ex) => {
    const completed = ex.sets.filter((s) => s.completed);
    let bestWeight = 0;
    let bestReps = 0;
    for (const s of completed) {
      if (s.weight > bestWeight || (s.weight === bestWeight && s.reps > bestReps)) {
        bestWeight = s.weight;
        bestReps = s.reps;
      }
    }
    const bestSet =
      bestWeight > 0 ? `${bestWeight} ${unit} × ${bestReps}` : `${bestReps} Wdh.`;
    return {
      name: ex.exerciseName,
      muscleGroup: ex.muscleGroup,
      setsCount: completed.length,
      bestSet,
    };
  });
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const supabaseEnabled = isSupabaseConfigured();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [customPlans, setCustomPlans] = useState<WorkoutPlan[]>([]);
  const [hiddenDefaultPlanIds, setHiddenDefaultPlanIds] = useState<string[]>([]);
  const [activeDraft, setActiveDraft] = useState<ActiveWorkoutDraft | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Social state
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [feedPosts, setFeedPosts] = useState<WorkoutPost[]>([]);
  const [socialLoading, setSocialLoading] = useState(false);
  const [stravaStatus, setStravaStatus] = useState<StravaStatus>(INITIAL_STRAVA_STATUS);

  const refreshStravaStatus = useCallback(async () => {
    setStravaStatus((prev) => ({ ...prev, loading: true }));
    const next = await fetchStravaStatus();
    setStravaStatus(next);
  }, []);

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

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
    }
  }, [theme]);

  const loadSocialForProfile = useCallback(async (profile: UserProfile) => {
    setSocialLoading(true);
    const supabase = getSupabaseBrowserClient();

    if (supabase && !profile.id.startsWith("local-")) {
      try {
        const { data: fsRows } = await supabase
          .from("friendships")
          .select("*")
          .or(`requester_id.eq.${profile.id},addressee_id.eq.${profile.id}`)
          .order("created_at", { ascending: false });

        const otherIds = Array.from(
          new Set(
            (fsRows ?? []).map((r) =>
              r.requester_id === profile.id ? r.addressee_id : r.requester_id
            )
          )
        );

        let profileMap = new Map<string, FriendProfile>();
        if (otherIds.length > 0) {
          const { data: otherProfs } = await supabase.rpc("get_public_profiles_by_ids", {
            target_ids: otherIds,
          });
          for (const p of (otherProfs ?? []) as Array<{
            id: string;
            display_name: string;
            username: string | null;
            avatar_url: string | null;
            goal: FriendProfile["goal"];
            bio: string | null;
          }>) {
            profileMap.set(p.id, {
              id: p.id,
              displayName: p.display_name,
              username: p.username || makeDefaultUsername(p.display_name, p.id),
              avatarUrl: p.avatar_url ?? null,
              goal: p.goal,
              bio: p.bio ?? "",
            });
          }
        }

        const mappedFriendships: Friendship[] = (fsRows ?? []).map((r) => {
          const otherId = r.requester_id === profile.id ? r.addressee_id : r.requester_id;
          return {
            id: r.id,
            requesterId: r.requester_id,
            addresseeId: r.addressee_id,
            status: r.status,
            createdAt: r.created_at,
            otherUser: profileMap.get(otherId) ?? {
              id: otherId,
              displayName: "Athlet",
              username: "athlet",
              goal: "muskelaufbau",
            },
          };
        });
        setFriendships(mappedFriendships);

        const { data: postRows } = await supabase
          .from("workout_posts")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(40);

        const postIds = (postRows ?? []).map((p) => p.id);
        let likesByPost = new Map<string, { count: number; likedByMe: boolean }>();
        let commentsByPost = new Map<string, PostComment[]>();

        if (postIds.length > 0) {
          const [{ data: likeRows }, { data: commentRows }] = await Promise.all([
            supabase.from("post_likes").select("post_id, user_id").in("post_id", postIds),
            supabase
              .from("post_comments")
              .select("*")
              .in("post_id", postIds)
              .order("created_at", { ascending: true }),
          ]);

          for (const l of likeRows ?? []) {
            const cur = likesByPost.get(l.post_id) ?? { count: 0, likedByMe: false };
            cur.count += 1;
            if (l.user_id === profile.id) cur.likedByMe = true;
            likesByPost.set(l.post_id, cur);
          }

          for (const c of commentRows ?? []) {
            const list = commentsByPost.get(c.post_id) ?? [];
            list.push({
              id: c.id,
              postId: c.post_id,
              userId: c.user_id,
              authorName: c.author_name,
              content: c.content,
              createdAt: c.created_at,
            });
            commentsByPost.set(c.post_id, list);
          }
        }

        const mappedPosts: WorkoutPost[] = (postRows ?? []).map((p) => {
          const likeMeta = likesByPost.get(p.id) ?? { count: 0, likedByMe: false };
          return {
            id: p.id,
            userId: p.user_id,
            workoutId: p.workout_id,
            authorName: p.author_name,
            authorUsername: p.author_username ?? undefined,
            authorAvatarUrl: p.author_avatar_url ?? null,
            title: p.title,
            caption: p.caption ?? "",
            photoUrl: p.photo_url ?? null,
            durationSeconds: Number(p.duration_seconds ?? 0),
            totalVolume: Number(p.total_volume ?? 0),
            totalSets: Number(p.total_sets ?? 0),
            prCount: Number(p.pr_count ?? 0),
            exercisesSummary: p.exercises_summary ?? [],
            visibility: p.visibility ?? "friends",
            createdAt: p.created_at,
            likesCount: likeMeta.count,
            likedByMe: likeMeta.likedByMe,
            comments: commentsByPost.get(p.id) ?? [],
          };
        });
        setFeedPosts(mappedPosts);
      } catch {
        // Fallback to local state on transient error
      } finally {
        setSocialLoading(false);
      }
      return;
    }

    // Local fallback mode: pre-seed 1 demo friend + 2 demo posts if empty so user can explore immediately
    const storedFriends = safeReadJSON<Friendship[] | null>(
      `${STORAGE_KEYS.FRIENDS_PREFIX}${profile.id}`,
      null
    );
    const storedPosts = safeReadJSON<WorkoutPost[] | null>(
      `${STORAGE_KEYS.POSTS_PREFIX}${profile.id}`,
      null
    );

    if (storedFriends) {
      setFriendships(storedFriends);
    } else {
      const initialFriends: Friendship[] = [
        {
          id: "demo-fs-1",
          requesterId: DEMO_ATHLETES[0].id,
          addresseeId: profile.id,
          status: "accepted",
          createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
          otherUser: DEMO_ATHLETES[0],
        },
        {
          id: "demo-fs-2",
          requesterId: DEMO_ATHLETES[1].id,
          addresseeId: profile.id,
          status: "pending",
          createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
          otherUser: DEMO_ATHLETES[1],
        },
      ];
      setFriendships(initialFriends);
      safeWriteJSON(`${STORAGE_KEYS.FRIENDS_PREFIX}${profile.id}`, initialFriends);
    }

    if (storedPosts) {
      setFeedPosts(storedPosts);
    } else {
      const initialPosts = createDemoFeedPosts();
      setFeedPosts(initialPosts);
      safeWriteJSON(`${STORAGE_KEYS.POSTS_PREFIX}${profile.id}`, initialPosts);
    }

    setSocialLoading(false);
  }, []);

  const loadUserData = useCallback(
    async (profile: UserProfile) => {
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
      const localHiddenPlans = safeReadJSON<string[]>(
        `${STORAGE_KEYS.HIDDEN_PLANS_PREFIX}${profile.id}`,
        []
      );
      const localDraft = safeReadJSON<ActiveWorkoutDraft | null>(
        `${STORAGE_KEYS.DRAFT_PREFIX}${profile.id}`,
        null
      );

      setWorkouts(localWorkouts);
      setCustomExercises(localCustomEx);
      setCustomPlans(localPlans);
      setHiddenDefaultPlanIds(localHiddenPlans);
      setActiveDraft(localDraft);

      if (isValidTheme(profile.theme)) {
        setThemeState(profile.theme);
      }

      void loadSocialForProfile(profile);

      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      if (!profile.id.startsWith("local-")) {
        void refreshStravaStatus();
      }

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
            photoUrl: row.photo_url ?? null,
            stravaActivityId: row.strava_activity_id ? Number(row.strava_activity_id) : null,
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
    [loadSocialForProfile, refreshStravaStatus]
  );

  useEffect(() => {
    const savedTheme =
      typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEYS.THEME) : null;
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
                  username: prof.username || makeDefaultUsername(prof.display_name, prof.id),
                  bio: prof.bio ?? "",
                  avatarUrl: prof.avatar_url ?? null,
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
                  streakStartOverride: prof.streak_start_override ?? null,
                  streakProtectedUntil: prof.streak_protected_until ?? null,
                  isAdmin: Boolean(prof.is_admin),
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
          // Unauthenticated
        } finally {
          setAuthLoading(false);
        }
        return;
      }

      const users = safeReadJSON<LocalStoredUser[]>(STORAGE_KEYS.LOCAL_USERS, []);
      const activeId =
        typeof window !== "undefined"
          ? window.localStorage.getItem(STORAGE_KEYS.LOCAL_ACTIVE_USER)
          : null;
      const found = users.find((u) => u.profile.id === activeId);

      if (found) {
        const enriched = {
          ...found.profile,
          username:
            found.profile.username ||
            makeDefaultUsername(found.profile.displayName, found.profile.id),
        };
        setUser(enriched);
        await loadUserData(enriched);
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

    void initAuth();
  }, [loadUserData]);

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
      if (supabase && !updated.id.startsWith("local-")) {
        await supabase.from("profiles").upsert({
          id: updated.id,
          email: updated.email,
          display_name: updated.displayName,
          username: updated.username?.trim().toLowerCase() || null,
          bio: updated.bio ?? "",
          avatar_url: updated.avatarUrl ?? null,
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
          pushToast({
            title: "Konto erstellt",
            description: `Willkommen, ${profile.displayName}!`,
            type: "success",
          });
        }
        return {};
      }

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
      pushToast({
        title: "Konto erstellt",
        description: `Willkommen bei PulseCoach, ${profile.displayName}!`,
        type: "success",
      });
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
                username: prof.username || makeDefaultUsername(prof.display_name, prof.id),
                bio: prof.bio ?? "",
                avatarUrl: prof.avatar_url ?? null,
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
                streakStartOverride: prof.streak_start_override ?? null,
                streakProtectedUntil: prof.streak_protected_until ?? null,
                isAdmin: Boolean(prof.is_admin),
                createdAt: prof.created_at,
              }
            : createDefaultProfile(data.user.id, cleanEmail, cleanEmail.split("@")[0], theme);
          setUser(profile);
          await loadUserData(profile);
          pushToast({
            title: "Erfolgreich angemeldet",
            description: `Schön dich zu sehen, ${profile.displayName}!`,
            type: "success",
          });
        }
        return {};
      }

      const users = safeReadJSON<LocalStoredUser[]>(STORAGE_KEYS.LOCAL_USERS, []);
      const match = users.find(
        (u) =>
          u.profile.email.toLowerCase() === cleanEmail && u.passwordHash === simpleHash(password)
      );
      if (!match) {
        return { error: "E-Mail oder Passwort nicht korrekt." };
      }

      window.localStorage.setItem(STORAGE_KEYS.LOCAL_ACTIVE_USER, match.profile.id);
      setUser(match.profile);
      await loadUserData(match.profile);
      pushToast({
        title: "Erfolgreich angemeldet",
        description: `Willkommen zurück, ${match.profile.displayName}!`,
        type: "success",
      });
      return {};
    },
    [loadUserData, pushToast, theme]
  );

  const signInWithOAuth = useCallback(
    async (provider: "google" | "github"): Promise<{ error?: string }> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return {
          error: "OAuth benötigt konfigurierte Supabase-Zugangsdaten in .env.local.",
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
    setFriendships([]);
    setFeedPosts([]);
    setStravaStatus(INITIAL_STRAVA_STATUS);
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
        if (supabase && !user.id.startsWith("local-")) {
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
        if (supabase && !user.id.startsWith("local-")) {
          await supabase
            .from("custom_exercises")
            .delete()
            .eq("id", exerciseId)
            .eq("user_id", user.id);
        }
      }
      pushToast({ title: "Übung entfernt", type: "info" });
    },
    [customExercises, pushToast, user]
  );

  const createWorkoutPost = useCallback(
    async (
      session: WorkoutSession,
      caption = "",
      visibility: "friends" | "public" = "friends",
      photoUrl: string | null = null
    ) => {
      if (!user) return;
      const prCount = session.exercises.reduce(
        (acc, ex) => acc + ex.sets.filter((s) => s.isPR).length,
        0
      );
      const summary = buildExercisesSummary(session, user.weightUnit);
      const resolvedPhotoUrl = photoUrl ?? session.photoUrl ?? null;
      const post: WorkoutPost = {
        id: generateId("post"),
        userId: user.id,
        workoutId: session.id,
        authorName: user.displayName,
        authorUsername: user.username,
        authorAvatarUrl: user.avatarUrl ?? null,
        title: session.title,
        caption: caption.trim() || session.notes || "",
        photoUrl: resolvedPhotoUrl,
        durationSeconds: session.durationSeconds,
        totalVolume: session.totalVolume,
        totalSets: session.totalSets,
        prCount,
        exercisesSummary: summary,
        visibility,
        createdAt: new Date().toISOString(),
        likesCount: 0,
        likedByMe: false,
        comments: [],
      };

      const next = [post, ...feedPosts];
      setFeedPosts(next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && !user.id.startsWith("local-")) {
        await supabase.from("workout_posts").insert({
          id: post.id,
          user_id: user.id,
          workout_id: session.id,
          author_name: post.authorName,
          author_username: post.authorUsername ?? null,
          author_avatar_url: post.authorAvatarUrl ?? null,
          title: post.title,
          caption: post.caption,
          photo_url: post.photoUrl ?? null,
          duration_seconds: post.durationSeconds,
          total_volume: post.totalVolume,
          total_sets: post.totalSets,
          pr_count: post.prCount,
          exercises_summary: post.exercisesSummary,
          visibility: post.visibility,
        });
      } else {
        safeWriteJSON(`${STORAGE_KEYS.POSTS_PREFIX}${user.id}`, next);
      }
    },
    [feedPosts, user]
  );

  const setStravaAutoPost = useCallback(
    async (autoPost: boolean) => {
      setStravaStatus((prev) => ({ ...prev, autoPost }));
      const ok = await updateStravaAutoPostSetting(autoPost);
      if (!ok) {
        setStravaStatus((prev) => ({ ...prev, autoPost: !autoPost }));
        pushToast({ title: "Einstellung konnte nicht gespeichert werden", type: "warning" });
        return;
      }
      pushToast({
        title: autoPost ? "Strava Auto-Post aktiviert" : "Strava Auto-Post pausiert",
        type: "info",
      });
    },
    [pushToast]
  );

  const disconnectStrava = useCallback(async () => {
    const ok = await disconnectStravaAccount();
    if (ok) {
      setStravaStatus((prev) => ({
        ...prev,
        connected: false,
        athleteName: null,
        connectedAt: null,
      }));
      pushToast({ title: "Strava-Verbindung getrennt", type: "info" });
    }
  }, [pushToast]);

  const publishWorkoutToStrava = useCallback(
    async (session: WorkoutSession): Promise<boolean> => {
      const res = await publishSessionToStrava(session, user?.weightUnit ?? "kg");
      if (!res.ok) {
        pushToast({
          title: "Strava-Upload fehlgeschlagen",
          description: res.error ?? "Bitte später erneut versuchen.",
          type: "warning",
        });
        return false;
      }

      if (res.stravaActivityId) {
        setWorkouts((prev) => {
          const updated = prev.map((w) =>
            w.id === session.id ? { ...w, stravaActivityId: res.stravaActivityId } : w
          );
          if (user) {
            safeWriteJSON(`${STORAGE_KEYS.WORKOUTS_PREFIX}${user.id}`, updated);
          }
          return updated;
        });
      }

      if (!res.alreadyPublished) {
        pushToast({
          title: "Auf Strava gepostet!",
          description: session.title,
          type: "success",
        });
      }
      return true;
    },
    [pushToast, user]
  );

  const saveWorkoutSession = useCallback(
    async (
      input: Omit<WorkoutSession, "id" | "userId">,
      shareOptions?: {
        shareToFeed: boolean;
        caption?: string;
        visibility?: "friends" | "public";
        photoUrl?: string | null;
        postToStrava?: boolean;
      }
    ): Promise<WorkoutSession> => {
      const userId = user?.id ?? "local-guest-athlete";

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
        photoUrl: shareOptions?.photoUrl ?? input.photoUrl ?? null,
        exercises: enrichedExercises,
        id: generateId("workout"),
        userId,
      };

      const next = [session, ...workouts];
      setWorkouts(next);
      setActiveDraft(null);
      safeWriteJSON(`${STORAGE_KEYS.WORKOUTS_PREFIX}${userId}`, next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && user && !user.id.startsWith("local-")) {
        await supabase.from("workouts").insert({
          id: session.id,
          user_id: user.id,
          title: session.title,
          plan_id: session.planId ?? null,
          started_at: session.startedAt,
          completed_at: session.completedAt,
          duration_seconds: session.durationSeconds,
          notes: session.notes ?? null,
          photo_url: session.photoUrl ?? null,
          exercises: session.exercises,
          total_volume: session.totalVolume,
          total_sets: session.totalSets,
        });
      }

      if (shareOptions?.shareToFeed && user) {
        await createWorkoutPost(
          session,
          shareOptions.caption ?? session.notes ?? "",
          shareOptions.visibility ?? "friends",
          shareOptions.photoUrl ?? session.photoUrl ?? null
        );
      }

      if (shareOptions?.postToStrava && user && !user.id.startsWith("local-")) {
        void publishWorkoutToStrava(session);
      }

      if (prCount > 0) {
        pushToast({
          title: `Neuer Rekord! (${prCount} PR${prCount > 1 ? "s" : ""})`,
          description: shareOptions?.shareToFeed
            ? `${session.title} gespeichert & im Feed geteilt.`
            : `${session.title} erfolgreich gespeichert.`,
          type: "pr",
        });
      } else {
        pushToast({
          title: shareOptions?.shareToFeed
            ? "Workout gespeichert & geteilt!"
            : "Workout gespeichert!",
          description: `${session.totalSets} Sätze · ${Math.round(session.totalVolume).toLocaleString("de-DE")} ${user?.weightUnit ?? "kg"} Volumen`,
          type: "success",
        });
      }

      return session;
    },
    [createWorkoutPost, publishWorkoutToStrava, pushToast, user, workouts]
  );

  const deleteWorkoutSession = useCallback(
    async (sessionId: string) => {
      const next = workouts.filter((w) => w.id !== sessionId);
      setWorkouts(next);
      if (user) {
        safeWriteJSON(`${STORAGE_KEYS.WORKOUTS_PREFIX}${user.id}`, next);
        const supabase = getSupabaseBrowserClient();
        if (supabase && !user.id.startsWith("local-")) {
          await supabase.from("workouts").delete().eq("id", sessionId).eq("user_id", user.id);
        }
      }
      pushToast({ title: "Workout gelöscht", type: "info" });
    },
    [pushToast, user, workouts]
  );

  const importWorkoutSessions = useCallback(
    async (
      sessionsInput: Omit<WorkoutSession, "id" | "userId">[],
      newCustomExercisesInput: Omit<Exercise, "id" | "isCustom" | "userId">[] = []
    ): Promise<{ importedWorkouts: number; importedExercises: number }> => {
      const userId = user?.id ?? "local-guest-athlete";

      // 1. Create any new custom exercises (avoid duplicates by normalized name)
      const existingNames = new Set(
        [...customExercises, ...DEFAULT_EXERCISES].map((e) =>
          e.name.trim().toLowerCase().replace(/\s+/g, " ")
        )
      );
      const createdExercises: Exercise[] = [];
      const createdIdByNormName = new Map<string, string>();

      for (const ex of newCustomExercisesInput) {
        const norm = ex.name.trim().toLowerCase().replace(/\s+/g, " ");
        if (existingNames.has(norm)) continue;
        existingNames.add(norm);
        const created: Exercise = {
          ...ex,
          id: generateId("ex"),
          isCustom: true,
          userId: user?.id,
        };
        createdExercises.push(created);
        createdIdByNormName.set(norm, created.id);
      }

      if (createdExercises.length > 0) {
        const nextCustom = [...createdExercises, ...customExercises];
        setCustomExercises(nextCustom);
        safeWriteJSON(`${STORAGE_KEYS.CUSTOM_EXERCISES_PREFIX}${userId}`, nextCustom);
      }

      // 2. Build WorkoutSession records & remap newly created custom exercise IDs
      const createdSessions: WorkoutSession[] = sessionsInput.map((s) => ({
        ...s,
        id: generateId("workout"),
        userId,
        exercises: s.exercises.map((ex) => {
          const norm = ex.exerciseName.trim().toLowerCase().replace(/\s+/g, " ");
          const mappedId = createdIdByNormName.get(norm);
          return mappedId ? { ...ex, exerciseId: mappedId } : ex;
        }),
      }));

      if (createdSessions.length > 0) {
        const merged = [...createdSessions, ...workouts].sort(
          (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
        );
        setWorkouts(merged);
        safeWriteJSON(`${STORAGE_KEYS.WORKOUTS_PREFIX}${userId}`, merged);
      }

      // 3. Batch-sync to Supabase in chunks of 50
      const supabase = getSupabaseBrowserClient();
      let syncWarning = false;
      if (supabase && user && !user.id.startsWith("local-")) {
        const CHUNK_SIZE = 50;

        for (let i = 0; i < createdExercises.length; i += CHUNK_SIZE) {
          const chunk = createdExercises.slice(i, i + CHUNK_SIZE).map((ex) => ({
            id: ex.id,
            user_id: user.id,
            name: ex.name,
            muscle_group: ex.muscleGroup,
            secondary_muscles: ex.secondaryMuscles,
            equipment: ex.equipment,
            difficulty: ex.difficulty,
            instructions: ex.instructions,
            tips: ex.tips,
          }));
          const { error } = await supabase.from("custom_exercises").insert(chunk);
          if (error) syncWarning = true;
        }

        for (let i = 0; i < createdSessions.length; i += CHUNK_SIZE) {
          const chunk = createdSessions.slice(i, i + CHUNK_SIZE).map((session) => ({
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
          }));
          const { error } = await supabase.from("workouts").insert(chunk);
          if (error) syncWarning = true;
        }
      }

      const totalSets = createdSessions.reduce((acc, s) => acc + s.totalSets, 0);
      pushToast({
        title: `${createdSessions.length} Workouts importiert!`,
        description: syncWarning
          ? `${totalSets} Sätze lokal gespeichert (Cloud-Sync teilweise verzögert).`
          : `${totalSets} Sätze${createdExercises.length > 0 ? ` · ${createdExercises.length} neue Übungen` : ""} übernommen.`,
        type: syncWarning ? "warning" : "success",
      });

      return {
        importedWorkouts: createdSessions.length,
        importedExercises: createdExercises.length,
      };
    },
    [customExercises, pushToast, user, workouts]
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
        if (supabase && !user.id.startsWith("local-")) {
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

  const updateWorkoutPlan = useCallback(
    async (planId: string, patch: Omit<WorkoutPlan, "id" | "userId" | "isDefault">) => {
      const existingCustom = customPlans.find((p) => p.id === planId);
      const isOverridingDefault = !existingCustom;

      const updatedPlan: WorkoutPlan = {
        ...patch,
        id: isOverridingDefault ? generateId("plan") : planId,
        userId: user?.id,
        isDefault: false,
      };

      const next = isOverridingDefault
        ? [updatedPlan, ...customPlans]
        : customPlans.map((p) => (p.id === planId ? updatedPlan : p));

      setCustomPlans(next);
      if (isOverridingDefault) {
        const nextHidden = Array.from(new Set([...hiddenDefaultPlanIds, planId]));
        setHiddenDefaultPlanIds(nextHidden);
        if (user) {
          safeWriteJSON(`${STORAGE_KEYS.HIDDEN_PLANS_PREFIX}${user.id}`, nextHidden);
        }
      }
      if (user) {
        safeWriteJSON(`${STORAGE_KEYS.PLANS_PREFIX}${user.id}`, next);
        const supabase = getSupabaseBrowserClient();
        if (supabase && !user.id.startsWith("local-")) {
          if (isOverridingDefault) {
            await supabase.from("workout_plans").insert({
              id: updatedPlan.id,
              user_id: user.id,
              name: updatedPlan.name,
              description: updatedPlan.description,
              muscle_focus: updatedPlan.muscleFocus,
              exercise_ids: updatedPlan.exerciseIds,
              estimated_minutes: updatedPlan.estimatedMinutes,
            });
          } else {
            await supabase
              .from("workout_plans")
              .update({
                name: updatedPlan.name,
                description: updatedPlan.description,
                muscle_focus: updatedPlan.muscleFocus,
                exercise_ids: updatedPlan.exerciseIds,
                estimated_minutes: updatedPlan.estimatedMinutes,
              })
              .eq("id", planId)
              .eq("user_id", user.id);
          }
        }
      }
      pushToast({
        title: "Trainingsplan aktualisiert",
        description: updatedPlan.name,
        type: "success",
      });
    },
    [customPlans, hiddenDefaultPlanIds, pushToast, user]
  );

  const deleteWorkoutPlan = useCallback(
    async (planId: string) => {
      const isDefaultPlan = DEFAULT_WORKOUT_PLANS.some((p) => p.id === planId);
      if (isDefaultPlan) {
        const nextHidden = Array.from(new Set([...hiddenDefaultPlanIds, planId]));
        setHiddenDefaultPlanIds(nextHidden);
        if (user) {
          safeWriteJSON(`${STORAGE_KEYS.HIDDEN_PLANS_PREFIX}${user.id}`, nextHidden);
        }
        pushToast({ title: "Trainingsplan gelöscht", type: "info" });
        return;
      }

      const next = customPlans.filter((p) => p.id !== planId);
      setCustomPlans(next);
      if (user) {
        safeWriteJSON(`${STORAGE_KEYS.PLANS_PREFIX}${user.id}`, next);
        const supabase = getSupabaseBrowserClient();
        if (supabase && !user.id.startsWith("local-")) {
          await supabase.from("workout_plans").delete().eq("id", planId).eq("user_id", user.id);
        }
      }
      pushToast({ title: "Trainingsplan gelöscht", type: "info" });
    },
    [customPlans, hiddenDefaultPlanIds, pushToast, user]
  );

  const restoreDefaultPlans = useCallback(() => {
    setHiddenDefaultPlanIds([]);
    if (user) {
      safeWriteJSON(`${STORAGE_KEYS.HIDDEN_PLANS_PREFIX}${user.id}`, []);
    }
    pushToast({ title: "Starter-Pläne wiederhergestellt", type: "success" });
  }, [pushToast, user]);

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

  // ===================== SOCIAL ACTIONS =====================
  const refreshSocial = useCallback(async () => {
    if (!user) return;
    await loadSocialForProfile(user);
  }, [loadSocialForProfile, user]);

  const searchUsers = useCallback(
    async (query: string): Promise<FriendProfile[]> => {
      const q = query.trim().replace(/^@/, "").toLowerCase();
      if (!q) return [];

      const supabase = getSupabaseBrowserClient();
      if (supabase && user && !user.id.startsWith("local-")) {
        const { data } = await supabase.rpc("search_public_profiles", {
          search_query: q,
        });

        return ((data ?? []) as Array<{
          id: string;
          display_name: string;
          username: string | null;
          avatar_url: string | null;
          goal: FriendProfile["goal"];
          bio: string | null;
        }>).map((p) => ({
          id: p.id,
          displayName: p.display_name,
          username: p.username || makeDefaultUsername(p.display_name, p.id),
          avatarUrl: p.avatar_url ?? null,
          goal: p.goal,
          bio: p.bio ?? "",
        }));
      }

      // Local fallback search across demo athletes + local users
      const localUsers = safeReadJSON<LocalStoredUser[]>(STORAGE_KEYS.LOCAL_USERS, [])
        .filter((u) => u.profile.id !== user?.id)
        .map((u) => ({
          id: u.profile.id,
          displayName: u.profile.displayName,
          username: u.profile.username || makeDefaultUsername(u.profile.displayName, u.profile.id),
          goal: u.profile.goal,
          bio: u.profile.bio ?? "",
        }));

      const pool = [...localUsers, ...DEMO_ATHLETES];
      return pool.filter(
        (p) =>
          p.displayName.toLowerCase().includes(q) || p.username.toLowerCase().includes(q)
      );
    },
    [user]
  );

  const sendFriendRequest = useCallback(
    async (target: FriendProfile) => {
      if (!user) return;
      if (friendships.some((f) => f.otherUser.id === target.id)) {
        pushToast({ title: "Bereits verbunden oder angefragt", type: "info" });
        return;
      }

      const newFs: Friendship = {
        id: generateId("fs"),
        requesterId: user.id,
        addresseeId: target.id,
        status: "pending",
        createdAt: new Date().toISOString(),
        otherUser: target,
      };

      const next = [newFs, ...friendships];
      setFriendships(next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && !user.id.startsWith("local-")) {
        const { error } = await supabase.from("friendships").insert({
          id: newFs.id,
          requester_id: user.id,
          addressee_id: target.id,
          status: "pending",
        });
        if (error) {
          setFriendships(friendships);
          pushToast({ title: "Anfrage fehlgeschlagen", description: error.message, type: "warning" });
          return;
        }
      } else {
        safeWriteJSON(`${STORAGE_KEYS.FRIENDS_PREFIX}${user.id}`, next);
      }

      pushToast({
        title: "Freundschaftsanfrage gesendet",
        description: `An @${target.username}`,
        type: "success",
      });
    },
    [friendships, pushToast, user]
  );

  const respondFriendRequest = useCallback(
    async (friendshipId: string, accept: boolean) => {
      if (!user) return;
      const nextStatus = accept ? "accepted" : "declined";
      const next = accept
        ? friendships.map((f) => (f.id === friendshipId ? { ...f, status: "accepted" as const } : f))
        : friendships.filter((f) => f.id !== friendshipId);

      setFriendships(next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && !user.id.startsWith("local-")) {
        if (accept) {
          await supabase
            .from("friendships")
            .update({ status: nextStatus })
            .eq("id", friendshipId);
          await loadSocialForProfile(user);
        } else {
          await supabase.from("friendships").delete().eq("id", friendshipId);
        }
      } else {
        safeWriteJSON(`${STORAGE_KEYS.FRIENDS_PREFIX}${user.id}`, next);
      }

      pushToast({
        title: accept ? "Freundschaft angenommen!" : "Anfrage abgelehnt",
        type: accept ? "success" : "info",
      });
    },
    [friendships, loadSocialForProfile, pushToast, user]
  );

  const removeFriend = useCallback(
    async (friendshipId: string) => {
      if (!user) return;
      const next = friendships.filter((f) => f.id !== friendshipId);
      setFriendships(next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && !user.id.startsWith("local-")) {
        await supabase.from("friendships").delete().eq("id", friendshipId);
      } else {
        safeWriteJSON(`${STORAGE_KEYS.FRIENDS_PREFIX}${user.id}`, next);
      }
      pushToast({ title: "Freund entfernt", type: "info" });
    },
    [friendships, pushToast, user]
  );

  const toggleLikePost = useCallback(
    async (postId: string) => {
      if (!user) return;
      const target = feedPosts.find((p) => p.id === postId);
      if (!target) return;

      const willLike = !target.likedByMe;
      const next = feedPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: willLike,
              likesCount: Math.max(0, p.likesCount + (willLike ? 1 : -1)),
            }
          : p
      );
      setFeedPosts(next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && !user.id.startsWith("local-")) {
        if (willLike) {
          await supabase.from("post_likes").insert({ post_id: postId, user_id: user.id });
        } else {
          await supabase
            .from("post_likes")
            .delete()
            .eq("post_id", postId)
            .eq("user_id", user.id);
        }
      } else {
        safeWriteJSON(`${STORAGE_KEYS.POSTS_PREFIX}${user.id}`, next);
      }
    },
    [feedPosts, user]
  );

  const addPostComment = useCallback(
    async (postId: string, content: string) => {
      if (!user || !content.trim()) return;
      const comment: PostComment = {
        id: generateId("comment"),
        postId,
        userId: user.id,
        authorName: user.displayName,
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };

      const next = feedPosts.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, comment] } : p
      );
      setFeedPosts(next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && !user.id.startsWith("local-")) {
        await supabase.from("post_comments").insert({
          id: comment.id,
          post_id: postId,
          user_id: user.id,
          author_name: comment.authorName,
          content: comment.content,
        });
      } else {
        safeWriteJSON(`${STORAGE_KEYS.POSTS_PREFIX}${user.id}`, next);
      }
    },
    [feedPosts, user]
  );

  const deleteWorkoutPost = useCallback(
    async (postId: string) => {
      if (!user) return;
      const target = feedPosts.find((p) => p.id === postId);
      const next = feedPosts.filter((p) => p.id !== postId);
      setFeedPosts(next);

      const supabase = getSupabaseBrowserClient();
      if (supabase && !user.id.startsWith("local-")) {
        await supabase.from("workout_posts").delete().eq("id", postId).eq("user_id", user.id);
        if (target?.photoUrl) {
          void deleteWorkoutPhotoByUrl(target.photoUrl);
        }
      } else {
        safeWriteJSON(`${STORAGE_KEYS.POSTS_PREFIX}${user.id}`, next);
      }
      pushToast({ title: "Beitrag gelöscht", type: "info" });
    },
    [feedPosts, pushToast, user]
  );

  const exercises = useMemo(
    () => [...customExercises, ...DEFAULT_EXERCISES],
    [customExercises]
  );

  const plans = useMemo(
    () => [
      ...customPlans,
      ...DEFAULT_WORKOUT_PLANS.filter((p) => !hiddenDefaultPlanIds.includes(p.id)),
    ],
    [customPlans, hiddenDefaultPlanIds]
  );

  const streakStats = useMemo(
    () =>
      calculateStreakStats(
        workouts,
        user?.weeklyGoal ?? 3,
        user?.streakMode ?? "weekly",
        {
          streakStartOverride: user?.streakStartOverride,
          streakProtectedUntil: user?.streakProtectedUntil,
        }
      ),
    [
      workouts,
      user?.weeklyGoal,
      user?.streakMode,
      user?.streakStartOverride,
      user?.streakProtectedUntil,
    ]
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
    importWorkoutSessions,
    deleteWorkoutSession,
    addWorkoutPlan,
    updateWorkoutPlan,
    deleteWorkoutPlan,
    restoreDefaultPlans,
    hasHiddenDefaultPlans: hiddenDefaultPlanIds.length > 0,
    loadDemoData,
    friendships,
    feedPosts,
    socialLoading,
    refreshSocial,
    searchUsers,
    sendFriendRequest,
    respondFriendRequest,
    removeFriend,
    createWorkoutPost,
    toggleLikePost,
    addPostComment,
    deleteWorkoutPost,
    stravaStatus,
    refreshStravaStatus,
    setStravaAutoPost,
    disconnectStrava,
    publishWorkoutToStrava,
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
