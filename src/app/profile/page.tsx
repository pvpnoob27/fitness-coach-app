"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Flame,
  LogIn,
  LogOut,
  Palette,
  Save,
  Settings2,
  Target,
  TrendingUp,
  User as UserIcon,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { GOAL_LABELS, formatVolume } from "@/lib/format";
import type { StreakMode, TrainingGoal, WeightUnit } from "@/types";

export default function ProfilePage() {
  const { user, streakStats, updateProfile, signOut, pushToast, supabaseEnabled } = useApp();

  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [goal, setGoal] = useState<TrainingGoal>(user?.goal ?? "muskelaufbau");
  const [weeklyGoal, setWeeklyGoal] = useState<number>(user?.weeklyGoal ?? 3);
  const [streakMode, setStreakMode] = useState<StreakMode>(user?.streakMode ?? "weekly");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(user?.weightUnit ?? "kg");
  const [defaultRestSeconds, setDefaultRestSeconds] = useState<number>(
    user?.defaultRestSeconds ?? 90
  );
  const [autoStartRestTimer, setAutoStartRestTimer] = useState<boolean>(
    user?.autoStartRestTimer ?? true
  );
  const [bodyWeightKg, setBodyWeightKg] = useState<string>(
    user?.bodyWeightKg ? String(user.bodyWeightKg) : ""
  );
  const [heightCm, setHeightCm] = useState<string>(
    user?.heightCm ? String(user.heightCm) : ""
  );
  const [age, setAge] = useState<string>(user?.age ? String(user.age) : "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName);
    setGoal(user.goal);
    setWeeklyGoal(user.weeklyGoal);
    setStreakMode(user.streakMode);
    setWeightUnit(user.weightUnit);
    setDefaultRestSeconds(user.defaultRestSeconds);
    setAutoStartRestTimer(user.autoStartRestTimer);
    setBodyWeightKg(user.bodyWeightKg ? String(user.bodyWeightKg) : "");
    setHeightCm(user.heightCm ? String(user.heightCm) : "");
    setAge(user.age ? String(user.age) : "");
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    await updateProfile({
      displayName: displayName.trim() || "Athlet",
      goal,
      weeklyGoal,
      streakMode,
      weightUnit,
      defaultRestSeconds,
      autoStartRestTimer,
      bodyWeightKg: bodyWeightKg ? Number(bodyWeightKg) : null,
      heightCm: heightCm ? Number(heightCm) : null,
      age: age ? Number(age) : null,
    });
    setSaving(false);
    pushToast({
      title: "Profil aktualisiert",
      description: "Deine Ziele und Einstellungen wurden gespeichert.",
      type: "success",
    });
  };

  const bmi =
    bodyWeightKg && heightCm && Number(heightCm) > 0
      ? (Number(bodyWeightKg) / Math.pow(Number(heightCm) / 100, 2)).toFixed(1)
      : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Profil & Einstellungen</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Verwalte dein Trainingsziel, Streak-Regeln, Körperdaten und dein Farb-Theme.
          </p>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-text-secondary transition hover:border-danger/50 hover:text-danger"
          >
            <LogOut className="h-4 w-4" /> Abmelden
          </button>
        ) : (
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
          >
            <LogIn className="h-4 w-4" /> Anmelden / Registrieren
          </Link>
        )}
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <Flame className="h-4 w-4 text-accent" /> Aktuelle Streak
          </div>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            {streakStats.currentStreak}{" "}
            <span className="text-xs font-normal text-text-muted">
              {streakStats.mode === "weekly" ? "Wochen" : "Tage"}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <Award className="h-4 w-4 text-accent-secondary" /> Rekord-Streak
          </div>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            {streakStats.longestStreak}{" "}
            <span className="text-xs font-normal text-text-muted">
              {streakStats.mode === "weekly" ? "Wochen" : "Tage"}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <Target className="h-4 w-4 text-accent" /> Workouts gesamt
          </div>
          <p className="mt-2 text-2xl font-bold text-text-primary">{streakStats.totalWorkouts}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <TrendingUp className="h-4 w-4 text-accent-secondary" /> Gesamtvolumen
          </div>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            {formatVolume(streakStats.totalVolume, user?.weightUnit ?? "kg")}
          </p>
        </div>
      </div>

      {/* Multi-Theme Section */}
      <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-primary">App-Design & Themes</h2>
            <p className="text-xs text-text-secondary">
              Alle Komponenten, Charts & Muskel-SVGs passen sich sofort an dein Theme an.
            </p>
          </div>
        </div>
        <ThemeSwitcher />
      </section>

      {/* Profile Form */}
      {user ? (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-3xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-base font-bold text-accent">
                {user.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg font-bold text-text-primary">Persönliche Daten & Coaching</h2>
                <p className="text-xs text-text-muted">
                  {user.email} · {supabaseEnabled ? "Supabase Cloud Sync" : "Lokaler Speicher"}
                </p>
              </div>
            </div>
            {bmi && (
              <span className="rounded-xl bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-text-secondary">
                BMI: <strong className="text-text-primary">{bmi}</strong>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
                <UserIcon className="h-3.5 w-3.5" /> Anzeigename
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
                <Target className="h-3.5 w-3.5" /> Primäres Trainingsziel
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as TrainingGoal)}
                className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
              >
                {(Object.keys(GOAL_LABELS) as TrainingGoal[]).map((key) => (
                  <option key={key} value={key}>
                    {GOAL_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Body Data */}
          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-text-muted uppercase">
              Körperdaten (Optional)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-text-secondary">Gewicht (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  min={30}
                  max={250}
                  value={bodyWeightKg}
                  onChange={(e) => setBodyWeightKg(e.target.value)}
                  placeholder="z. B. 78.5"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-text-secondary">Größe (cm)</label>
                <input
                  type="number"
                  min={120}
                  max={230}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="z. B. 180"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-text-secondary">Alter</label>
                <input
                  type="number"
                  min={14}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="z. B. 28"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>

          {/* Streak & Workout Settings */}
          <div className="border-t border-border pt-5">
            <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-wider text-text-muted uppercase">
              <Settings2 className="h-3.5 w-3.5" /> Streak & Workout-Einstellungen
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  Streak-Modus
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStreakMode("weekly")}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                      streakMode === "weekly"
                        ? "border-accent bg-accent-soft font-semibold text-text-primary"
                        : "border-border bg-surface-elevated text-text-secondary"
                    }`}
                  >
                    <div className="font-semibold">Wochenziel</div>
                    <div className="mt-0.5 text-[11px] text-text-muted">
                      Ruhetage bleiben erhalten
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStreakMode("daily")}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                      streakMode === "daily"
                        ? "border-accent bg-accent-soft font-semibold text-text-primary"
                        : "border-border bg-surface-elevated text-text-secondary"
                    }`}
                  >
                    <div className="font-semibold">Täglich</div>
                    <div className="mt-0.5 text-[11px] text-text-muted">
                      Jeder Tag in Folge zählt
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  Wochenziel: <span className="text-accent">{weeklyGoal}× pro Woche</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={7}
                  value={weeklyGoal}
                  onChange={(e) => setWeeklyGoal(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent)]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-text-muted">
                  <span>1×</span>
                  <span>3×</span>
                  <span>5×</span>
                  <span>7×</span>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  Gewichtseinheit
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["kg", "lbs"] as WeightUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setWeightUnit(u)}
                      className={`rounded-xl border py-2 text-sm font-semibold uppercase transition ${
                        weightUnit === u
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-surface-elevated text-text-secondary"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  Standard-Pausenzeit (Rest-Timer)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[60, 90, 120, 180].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDefaultRestSeconds(sec)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${
                        defaultRestSeconds === sec
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-surface-elevated text-text-secondary"
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-surface-elevated/70 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  Pausen-Timer automatisch starten
                </p>
                <p className="text-xs text-text-muted">
                  Startet den Rest-Timer sofort, wenn du einen Satz als abgeschlossen abhakst.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoStartRestTimer}
                onChange={(e) => setAutoStartRestTimer(e.target.checked)}
                className="h-5 w-5 accent-[var(--accent)]"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground transition hover:bg-accent-strong disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Speichert..." : "Änderungen speichern"}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-surface p-8 text-center">
          <p className="text-base font-semibold text-text-primary">Du bist aktuell abgemeldet</p>
          <p className="mt-1 text-sm text-text-secondary">
            Melde dich an oder erstelle ein kostenloses Konto, um dein Profil und deine Workouts
            persönlich zu speichern.
          </p>
          <Link
            href="/auth"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground"
          >
            <LogIn className="h-4 w-4" /> Zum Login
          </Link>
        </div>
      )}
    </div>
  );
}
