"use client";

import React from "react";
import Link from "next/link";
import { Award, Flame, LogIn, Settings, Target, TrendingUp, Users } from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { GOAL_LABELS, formatShortDate, formatVolume } from "@/lib/format";

export default function ProfilePage() {
  const { user, streakStats, friendships, feedPosts } = useApp();

  if (!user) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
        <p className="text-lg font-bold text-text-primary">Du bist aktuell abgemeldet</p>
        <p className="mt-1 text-sm text-text-secondary">
          Melde dich an, um dein Profil, deine Statistiken und deine Freunde zu sehen.
        </p>
        <Link
          href="/auth"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground"
        >
          <LogIn className="h-4 w-4" /> Zum Login
        </Link>
      </div>
    );
  }

  const acceptedFriends = friendships.filter((f) => f.status === "accepted").length;
  const myPosts = feedPosts.filter((p) => p.userId === user.id);

  return (
    <div className="space-y-6">
      {/* Clean Profile Header Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-surface p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-xl font-extrabold text-accent">
            {user.displayName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-text-primary">{user.displayName}</h1>
            <p className="text-sm font-medium text-accent">@{user.username ?? "athlet"}</p>
            {user.bio ? (
              <p className="mt-1 text-xs text-text-secondary">{user.bio}</p>
            ) : (
              <p className="mt-1 text-xs text-text-muted">
                Ziel: {GOAL_LABELS[user.goal]} · {acceptedFriends} Freunde
              </p>
            )}
          </div>
        </div>

        <Link
          href="/settings"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2.5 text-xs font-semibold text-text-primary transition hover:border-accent"
        >
          <Settings className="h-4 w-4 text-accent" /> Profil & Einstellungen bearbeiten
        </Link>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <Flame className="h-4 w-4 text-accent" /> Streak
          </div>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            {streakStats.currentStreak}{" "}
            <span className="text-xs font-normal text-text-muted">
              {streakStats.mode === "weekly" ? "Wo." : "Tage"}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <Award className="h-4 w-4 text-accent-secondary" /> Rekord
          </div>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            {streakStats.longestStreak}{" "}
            <span className="text-xs font-normal text-text-muted">
              {streakStats.mode === "weekly" ? "Wo." : "Tage"}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <Target className="h-4 w-4 text-accent" /> Workouts
          </div>
          <p className="mt-2 text-2xl font-bold text-text-primary">{streakStats.totalWorkouts}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <TrendingUp className="h-4 w-4 text-accent-secondary" /> Volumen
          </div>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            {formatVolume(streakStats.totalVolume, user.weightUnit)}
          </p>
        </div>
      </div>

      {/* Own Shared Posts */}
      <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-text-primary">Deine geteilten Workout-Beiträge</h2>
          <Link
            href="/friends"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
          >
            <Users className="h-3.5 w-3.5" /> Zum Freunde-Feed
          </Link>
        </div>

        {myPosts.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-text-secondary">
            Du hast noch keine Workouts im Feed geteilt. Aktiviere beim Abschließen eines Workouts
            einfach „Im Freunde-Feed teilen“.
          </p>
        ) : (
          <div className="space-y-2.5">
            {myPosts.map((post) => (
              <div
                key={post.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-surface-elevated/50 p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-text-primary">{post.title}</p>
                  <p className="text-xs text-text-muted">
                    {formatShortDate(post.createdAt)} · {post.likesCount} Likes ·{" "}
                    {post.comments.length} Kommentare
                  </p>
                </div>
                <span className="text-xs font-bold text-accent">
                  {formatVolume(post.totalVolume, user.weightUnit)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
