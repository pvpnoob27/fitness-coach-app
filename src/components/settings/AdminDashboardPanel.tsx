"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bug,
  Calendar,
  CheckCircle2,
  Dumbbell,
  Flame,
  Heart,
  Lightbulb,
  Loader2,
  MessageSquare,
  MessageSquareHeart,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  ShieldOff,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { formatShortDate, formatVolume } from "@/lib/format";

interface AdminStats {
  totalUsers: number;
  totalWorkouts: number;
  totalPosts: number;
  totalFriendships: number;
  activeLast7Days: number;
  openFeedback?: number;
}

interface AdminUserRow {
  id: string;
  email: string;
  displayName: string;
  username: string | null;
  avatarUrl: string | null;
  isAdmin: boolean;
  goal: string;
  streakMode: string;
  weeklyGoal: number;
  streakStartOverride: string | null;
  streakProtectedUntil: string | null;
  createdAt: string;
  workoutsCount: number;
  lastWorkoutAt: string | null;
}

interface AdminPostRow {
  id: string;
  userId: string;
  authorName: string;
  authorUsername: string | null;
  title: string;
  caption: string | null;
  totalSets: number;
  totalVolume: number;
  visibility: string;
  createdAt: string;
}

interface AdminFeedbackRow {
  id: string;
  userId: string | null;
  authorName: string;
  authorUsername: string | null;
  category: "idee" | "bug" | "lob";
  rating: number | null;
  message: string;
  status: "open" | "done";
  createdAt: string;
}

interface AdminOverviewData {
  stats: AdminStats;
  users: AdminUserRow[];
  posts: AdminPostRow[];
  feedback?: AdminFeedbackRow[];
}

export function AdminDashboardPanel() {
  const { user, pushToast } = useApp();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<"users" | "posts" | "feedback">("users");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Inline Streak-Override editor state
  const [streakEditUser, setStreakEditUser] = useState<AdminUserRow | null>(null);
  const [streakStartInput, setStreakStartInput] = useState("");
  const [streakUntilInput, setStreakUntilInput] = useState("");

  const fetchOverview = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase ist nicht konfiguriert.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const { data: rpcData, error: rpcError } = await supabase.rpc("admin_get_overview");
    if (rpcError) {
      setError(rpcError.message);
      setLoading(false);
      return;
    }
    setData(rpcData as AdminOverviewData);
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchOverview();
  }, [fetchOverview]);

  const filteredUsers = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.users;
    return data.users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        (u.username ?? "").toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [data, search]);

  const handleDeleteUser = async (target: AdminUserRow) => {
    if (target.id === user?.id) return;
    const confirmed = window.confirm(
      `Nutzer „${target.displayName}“ (@${target.username ?? target.email}) wirklich DAUERHAFT löschen?\n\nAlle Workouts, Pläne, Beiträge und das Login-Konto werden unwiderruflich entfernt.`
    );
    if (!confirmed) return;

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusyId(target.id);
    const { error: err } = await supabase.rpc("admin_delete_user", {
      target_user_id: target.id,
    });
    setBusyId(null);

    if (err) {
      pushToast({ title: "Löschen fehlgeschlagen", description: err.message, type: "warning" });
      return;
    }
    pushToast({
      title: "Nutzer entfernt",
      description: `${target.displayName} wurde vollständig gelöscht.`,
      type: "success",
    });
    void fetchOverview();
  };

  const handleToggleAdmin = async (target: AdminUserRow) => {
    if (target.id === user?.id) return;
    const nextAdmin = !target.isAdmin;
    const confirmed = window.confirm(
      nextAdmin
        ? `„${target.displayName}“ wirklich Admin-Rechte verleihen?`
        : `„${target.displayName}“ die Admin-Rechte wirklich entziehen?`
    );
    if (!confirmed) return;

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusyId(target.id);
    const { error: err } = await supabase.rpc("admin_toggle_admin", {
      target_user_id: target.id,
      make_admin: nextAdmin,
    });
    setBusyId(null);

    if (err) {
      pushToast({ title: "Aktion fehlgeschlagen", description: err.message, type: "warning" });
      return;
    }
    pushToast({
      title: nextAdmin ? "Admin-Rechte erteilt" : "Admin-Rechte entzogen",
      description: target.displayName,
      type: "success",
    });
    void fetchOverview();
  };

  const handleClearWorkouts = async (target: AdminUserRow) => {
    const confirmed = window.confirm(
      `Alle ${target.workoutsCount} Workouts von „${target.displayName}“ wirklich löschen?`
    );
    if (!confirmed) return;

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusyId(target.id);
    const { error: err } = await supabase.rpc("admin_clear_user_workouts", {
      target_user_id: target.id,
    });
    setBusyId(null);

    if (err) {
      pushToast({ title: "Fehler", description: err.message, type: "warning" });
      return;
    }
    pushToast({
      title: "Workouts zurückgesetzt",
      description: `Alle Workouts von ${target.displayName} wurden gelöscht.`,
      type: "info",
    });
    void fetchOverview();
  };

  const openStreakEditor = (target: AdminUserRow) => {
    setStreakEditUser(target);
    setStreakStartInput(target.streakStartOverride ?? "");
    setStreakUntilInput(
      target.streakProtectedUntil ?? new Date().toISOString().slice(0, 10)
    );
  };

  const handleSaveStreakOverride = async (clear = false) => {
    if (!streakEditUser) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setBusyId(streakEditUser.id);
    const { error: err } = await supabase.rpc("admin_set_user_streak", {
      target_user_id: streakEditUser.id,
      start_override: clear ? null : streakStartInput || null,
      protected_until: clear ? null : streakUntilInput || null,
    });
    setBusyId(null);

    if (err) {
      pushToast({ title: "Fehler", description: err.message, type: "warning" });
      return;
    }
    pushToast({
      title: clear ? "Streak-Schutz entfernt" : "Streak-Schutz gespeichert",
      description: streakEditUser.displayName,
      type: "success",
    });
    setStreakEditUser(null);
    void fetchOverview();
  };

  const handleDeletePost = async (post: AdminPostRow) => {
    if (!window.confirm(`Beitrag „${post.title}“ von ${post.authorName} wirklich löschen?`)) {
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusyId(post.id);
    const { error: err } = await supabase.rpc("admin_delete_post", {
      target_post_id: post.id,
    });
    setBusyId(null);

    if (err) {
      pushToast({ title: "Löschen fehlgeschlagen", description: err.message, type: "warning" });
      return;
    }
    pushToast({ title: "Beitrag moderiert & gelöscht", type: "info" });
    void fetchOverview();
  };

  const handleToggleFeedbackStatus = async (item: AdminFeedbackRow) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const nextStatus = item.status === "open" ? "done" : "open";
    setBusyId(item.id);
    const { error: err } = await supabase
      .from("app_feedback")
      .update({ status: nextStatus })
      .eq("id", item.id);
    setBusyId(null);

    if (err) {
      pushToast({ title: "Fehler", description: err.message, type: "warning" });
      return;
    }
    void fetchOverview();
  };

  const handleDeleteFeedback = async (item: AdminFeedbackRow) => {
    if (!window.confirm("Dieses Feedback dauerhaft löschen?")) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusyId(item.id);
    const { error: err } = await supabase.from("app_feedback").delete().eq("id", item.id);
    setBusyId(null);

    if (err) {
      pushToast({ title: "Löschen fehlgeschlagen", description: err.message, type: "warning" });
      return;
    }
    pushToast({ title: "Feedback gelöscht", type: "info" });
    void fetchOverview();
  };

  if (!user?.isAdmin) {
    return null;
  }

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="studio-card rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-brand-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-[#14181f] shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-text-primary">Admin-Dashboard</h2>
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold text-accent-foreground uppercase">
                  Superuser
                </span>
              </div>
              <p className="text-xs text-text-secondary">
                Nutzerverwaltung, Streak-Schutz, Rollen & Community-Moderation (serverseitig über
                Supabase abgesichert).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchOverview()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-3.5 py-2 text-xs font-semibold text-text-primary transition hover:border-accent disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Aktualisieren
          </button>
        </div>

        {/* Platform KPIs */}
        {data && (
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <div className="rounded-2xl border border-border bg-surface-elevated/60 p-3">
              <p className="flex items-center gap-1 text-[11px] text-text-muted">
                <Users className="h-3.5 w-3.5" /> Nutzer
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-text-primary">
                {data.stats.totalUsers}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface-elevated/60 p-3">
              <p className="flex items-center gap-1 text-[11px] text-text-muted">
                <Activity className="h-3.5 w-3.5 text-[#58cc3e]" /> Aktiv (7T)
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-text-primary">
                {data.stats.activeLast7Days}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface-elevated/60 p-3">
              <p className="flex items-center gap-1 text-[11px] text-text-muted">
                <Dumbbell className="h-3.5 w-3.5" /> Workouts
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-text-primary">
                {data.stats.totalWorkouts}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface-elevated/60 p-3">
              <p className="flex items-center gap-1 text-[11px] text-text-muted">
                <MessageSquare className="h-3.5 w-3.5" /> Beiträge
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-text-primary">
                {data.stats.totalPosts}
              </p>
            </div>
            <div className="col-span-2 rounded-2xl border border-border bg-surface-elevated/60 p-3 sm:col-span-1">
              <p className="text-[11px] text-text-muted">Freundschaften</p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-text-primary">
                {data.stats.totalFriendships}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Loading / Error */}
      {loading && !data && (
        <div className="studio-card flex items-center justify-center gap-2 rounded-[28px] p-10 text-sm text-text-secondary">
          <Loader2 className="h-4 w-4 animate-spin" /> Lade Admin-Daten...
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-danger/40 bg-danger/10 p-4 text-xs text-danger">
          Fehler beim Laden: {error}
        </div>
      )}

      {/* Sub-Navigation: Users vs. Feed Moderation */}
      {data && (
        <div className="studio-card space-y-4 rounded-[28px] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1 rounded-full border border-border bg-surface-elevated p-1">
              <button
                type="button"
                onClick={() => setSubTab("users")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  subTab === "users"
                    ? "bg-accent text-accent-foreground"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <Users className="h-3.5 w-3.5" /> Nutzer ({data.users.length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab("posts")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  subTab === "posts"
                    ? "bg-accent text-accent-foreground"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" /> Feed ({data.posts.length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab("feedback")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  subTab === "feedback"
                    ? "bg-accent text-accent-foreground"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <MessageSquareHeart className="h-3.5 w-3.5" /> Feedback ({(data.feedback ?? []).length})
                {(data.stats.openFeedback ?? 0) > 0 && (
                  <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f27b6d] px-1 text-[10px] font-bold text-white">
                    {data.stats.openFeedback}
                  </span>
                )}
              </button>
            </div>

            {subTab === "users" && (
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nutzer, @handle, E-Mail..."
                  className="w-full rounded-full border border-border bg-surface-elevated py-2 pr-3.5 pl-9 text-xs text-text-primary outline-none focus:border-accent"
                />
              </div>
            )}
          </div>

          {/* Inline Streak-Override Editor Modal-Box */}
          {streakEditUser && (
            <div className="rounded-2xl border border-accent/40 bg-surface-elevated p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
                  <Flame className="h-4 w-4 text-[#f27b6d]" />
                  Streak-Schutz für {streakEditUser.displayName} (@{streakEditUser.username})
                </p>
                <button
                  type="button"
                  onClick={() => setStreakEditUser(null)}
                  className="rounded-lg p-1 text-text-muted hover:text-text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-text-secondary">
                    Streak läuft seit (Startdatum)
                  </label>
                  <input
                    type="date"
                    value={streakStartInput}
                    onChange={(e) => setStreakStartInput(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-text-secondary">
                    Geschützt bis (inklusive)
                  </label>
                  <input
                    type="date"
                    value={streakUntilInput}
                    onChange={(e) => setStreakUntilInput(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                {streakEditUser.streakStartOverride && (
                  <button
                    type="button"
                    onClick={() => void handleSaveStreakOverride(true)}
                    className="rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-text-secondary hover:border-danger hover:text-danger"
                  >
                    Schutz entfernen
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleSaveStreakOverride(false)}
                  className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-accent-foreground hover:bg-accent-strong"
                >
                  Speichern
                </button>
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {subTab === "users" && (
            <div className="space-y-2.5">
              {filteredUsers.map((u) => {
                const isSelf = u.id === user.id;
                const isBusy = busyId === u.id;
                return (
                  <div
                    key={u.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface-elevated/50 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar name={u.displayName} avatarUrl={u.avatarUrl} size="md" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-text-primary">
                            {u.displayName}
                          </p>
                          {u.username && (
                            <span className="text-xs font-medium text-text-muted">
                              @{u.username}
                            </span>
                          )}
                          {u.isAdmin && (
                            <span className="bg-brand-gradient rounded-full px-2 py-0.5 text-[10px] font-bold text-[#14181f]">
                              Admin
                            </span>
                          )}
                          {isSelf && (
                            <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-text-muted">
                              Du
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-text-secondary">{u.email}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
                          <span>{u.workoutsCount} Workouts</span>
                          <span>· Seit {formatShortDate(u.createdAt)}</span>
                          {u.streakStartOverride && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-text-primary">
                              <Calendar className="h-3 w-3" /> Streak ab {u.streakStartOverride}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openStreakEditor(u)}
                        title="Streak-Start / Streak-Saver setzen"
                        className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-text-primary transition hover:border-accent"
                      >
                        <Flame className="h-3.5 w-3.5 text-[#f27b6d]" /> Streak
                      </button>

                      {!isSelf && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleAdmin(u)}
                          title={u.isAdmin ? "Admin-Rechte entziehen" : "Zum Admin machen"}
                          className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-text-primary transition hover:border-accent"
                        >
                          {u.isAdmin ? (
                            <>
                              <ShieldOff className="h-3.5 w-3.5 text-warning" /> Entziehen
                            </>
                          ) : (
                            <>
                              <Shield className="h-3.5 w-3.5 text-[#58cc3e]" /> Admin
                            </>
                          )}
                        </button>
                      )}

                      {u.workoutsCount > 0 && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleClearWorkouts(u)}
                          title="Alle Workouts dieses Nutzers löschen"
                          className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-text-secondary transition hover:border-warning hover:text-warning"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Reset
                        </button>
                      )}

                      {!isSelf && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteUser(u)}
                          title="Nutzer dauerhaft entfernen"
                          className="inline-flex items-center gap-1 rounded-full border border-danger/30 bg-danger/10 px-2.5 py-1.5 text-[11px] font-bold text-danger transition hover:bg-danger hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Entfernen
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredUsers.length === 0 && (
                <p className="py-6 text-center text-xs text-text-muted">
                  Keine Nutzer für „{search}“ gefunden.
                </p>
              )}
            </div>
          )}

          {/* FEED MODERATION TAB */}
          {subTab === "posts" && (
            <div className="space-y-2.5">
              {data.posts.length === 0 ? (
                <p className="py-6 text-center text-xs text-text-muted">
                  Noch keine Beiträge im Community-Feed vorhanden.
                </p>
              ) : (
                data.posts.map((post) => (
                  <div
                    key={post.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-surface-elevated/50 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-text-primary">{post.title}</p>
                        <span className="text-xs text-text-muted">
                          von {post.authorName}
                          {post.authorUsername ? ` (@${post.authorUsername})` : ""}
                        </span>
                      </div>
                      {post.caption && (
                        <p className="mt-1 text-xs text-text-secondary">{post.caption}</p>
                      )}
                      <p className="mt-1 text-[11px] text-text-muted">
                        {formatShortDate(post.createdAt)} · {post.totalSets} Sätze ·{" "}
                        {formatVolume(post.totalVolume, "kg")} · {post.visibility}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === post.id}
                      onClick={() => void handleDeletePost(post)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-danger/30 bg-danger/10 px-3 py-1.5 text-[11px] font-bold text-danger transition hover:bg-danger hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Löschen
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
          {/* FEEDBACK TAB (Admin-Only) */}
          {subTab === "feedback" && (
            <div className="space-y-2.5">
              {(data.feedback ?? []).length === 0 ? (
                <p className="py-6 text-center text-xs text-text-muted">
                  Noch kein Nutzer-Feedback eingegangen.
                </p>
              ) : (
                (data.feedback ?? []).map((item) => {
                  const isDone = item.status === "done";
                  const CatIcon =
                    item.category === "bug" ? Bug : item.category === "lob" ? Heart : Lightbulb;
                  const catLabel =
                    item.category === "bug"
                      ? "Bug"
                      : item.category === "lob"
                        ? "Lob"
                        : "Idee";

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border border-border bg-surface-elevated/50 p-4 transition ${
                        isDone ? "opacity-60" : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-bold text-text-primary">
                            <CatIcon className="h-3 w-3" /> {catLabel}
                          </span>
                          <span className="text-xs font-bold text-text-primary">
                            {item.authorName}
                          </span>
                          {item.authorUsername && (
                            <span className="text-xs text-text-muted">@{item.authorUsername}</span>
                          )}
                          {item.rating !== null && (
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#e5a93c]">
                              <Star className="h-3.5 w-3.5 fill-[#f3c86b] text-[#f3c86b]" />
                              {item.rating}/5
                            </span>
                          )}
                          <span className="text-[11px] text-text-muted">
                            · {formatShortDate(item.createdAt)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void handleToggleFeedbackStatus(item)}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                              isDone
                                ? "border-[#58cc3e]/40 bg-[#58cc3e]/15 text-[#3ca828]"
                                : "border-border bg-surface text-text-secondary hover:border-accent hover:text-text-primary"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {isDone ? "Erledigt" : "Abhaken"}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void handleDeleteFeedback(item)}
                            className="rounded-full p-1.5 text-text-muted hover:bg-danger/10 hover:text-danger"
                            title="Feedback löschen"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-text-primary">
                        {item.message}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
