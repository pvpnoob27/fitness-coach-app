"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Camera,
  LogIn,
  LogOut,
  Palette,
  Save,
  Settings2,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { useApp } from "@/context/AppProvider";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { compressImageToAvatarDataUrl } from "@/lib/avatar";
import { GOAL_LABELS } from "@/lib/format";
import type { StreakMode, TrainingGoal, WeightUnit } from "@/types";

type SettingsTab = "design" | "training" | "body" | "account";

export default function SettingsPage() {
  const { user, updateProfile, signOut, pushToast, supabaseEnabled } = useApp();

  const [tab, setTab] = useState<SettingsTab>("design");
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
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
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName);
    setUsername(user.username ?? "");
    setBio(user.bio ?? "");
    setGoal(user.goal);
    setWeeklyGoal(user.weeklyGoal);
    setStreakMode(user.streakMode);
    setWeightUnit(user.weightUnit);
    setDefaultRestSeconds(user.defaultRestSeconds);
    setAutoStartRestTimer(user.autoStartRestTimer);
    setBodyWeightKg(user.bodyWeightKg ? String(user.bodyWeightKg) : "");
    setHeightCm(user.heightCm ? String(user.heightCm) : "");
    setAge(user.age ? String(user.age) : "");
    setAvatarUrl(user.avatarUrl ?? null);
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToAvatarDataUrl(file, 256);
      setAvatarUrl(dataUrl);
      await updateProfile({ avatarUrl: dataUrl });
      pushToast({ title: "Profilbild aktualisiert", type: "success" });
    } catch (err) {
      pushToast({
        title: "Upload fehlgeschlagen",
        description: err instanceof Error ? err.message : "Ungültiges Bild",
        type: "warning",
      });
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const cleanUsername = username
      .trim()
      .replace(/^@/, "")
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "");

    await updateProfile({
      displayName: displayName.trim() || "Athlet",
      username: cleanUsername || user.username,
      bio: bio.trim(),
      avatarUrl,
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
      title: "Einstellungen gespeichert",
      description: "Deine Änderungen sind sofort aktiv.",
      type: "success",
    });
  };

  const bmi =
    bodyWeightKg && heightCm && Number(heightCm) > 0
      ? (Number(bodyWeightKg) / Math.pow(Number(heightCm) / 100, 2)).toFixed(1)
      : null;

  const TABS: Array<{ id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "design", label: "Design & Themes", icon: Palette },
    { id: "training", label: "Training & Streak", icon: Settings2 },
    { id: "body", label: "Körperdaten", icon: Activity },
    { id: "account", label: "Konto & Profil", icon: UserIcon },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Einstellungen</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Alle App-Optionen übersichtlich an einem Ort — Themes, Training, Körperdaten & Konto.
        </p>
      </div>

      {/* Clean Tab Bar */}
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-border bg-surface p-1.5">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "bg-accent text-accent-foreground shadow-sm"
                  : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Design & Themes */}
      {tab === "design" && (
        <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-bold text-text-primary">Farb-Theme wählen</h2>
          <p className="mt-1 mb-5 text-xs text-text-secondary">
            Alle Komponenten, Muskel-SVGs und Heatmaps passen sich sofort an und werden in deinem
            Konto gespeichert.
          </p>
          <ThemeSwitcher />
        </section>
      )}

      {/* Tabs 2–4 require user profile */}
      {tab !== "design" && !user && (
        <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-base font-bold text-text-primary">Anmeldung erforderlich</p>
          <p className="mt-1 text-sm text-text-secondary">
            Melde dich an, um deine Trainings-, Körper- und Kontodaten zu verwalten.
          </p>
          <Link
            href="/auth"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground"
          >
            <LogIn className="h-4 w-4" /> Zum Login
          </Link>
        </div>
      )}

      {tab !== "design" && user && (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-3xl border border-border bg-surface p-5 sm:p-6"
        >
          {/* Tab 2: Training & Streak */}
          {tab === "training" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-text-primary">Training, Rest-Timer & Streak</h2>
                <p className="text-xs text-text-secondary">
                  Lege dein Ziel, deine Gewichtseinheit und deinen Pausen-Timer fest.
                </p>
              </div>

              {/* Profile Picture Upload */}
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface-elevated/60 p-4">
                <UserAvatar name={displayName || user.displayName} avatarUrl={avatarUrl} size="lg" />
                <div className="space-y-2">
                  <p className="text-sm font-bold text-text-primary">Profilbild</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-accent-foreground hover:bg-accent-strong"
                    >
                      <Camera className="h-3.5 w-3.5" /> Bild wählen
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={async () => {
                          setAvatarUrl(null);
                          await updateProfile({ avatarUrl: null });
                          pushToast({ title: "Profilbild entfernt", type: "info" });
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-text-secondary hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Entfernen
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                    Primäres Trainingsziel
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
                        className={`rounded-xl border py-2.5 text-sm font-semibold uppercase transition ${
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
                        Ruhetage erlaubt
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
                        Jeder Tag zählt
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

                <div className="sm:col-span-2">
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

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-surface-elevated/70 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    Pausen-Timer automatisch starten
                  </p>
                  <p className="text-xs text-text-muted">
                    Startet den Rest-Timer sofort beim Abhaken eines Satzes.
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
          )}

          {/* Tab 3: Body Data */}
          {tab === "body" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-text-primary">Körperdaten (Optional)</h2>
                  <p className="text-xs text-text-secondary">
                    Hilft dir, deinen langfristigen Fortschritt im Blick zu behalten.
                  </p>
                </div>
                {bmi && (
                  <span className="rounded-xl bg-accent-soft px-3 py-1.5 text-xs font-bold text-accent">
                    BMI: {bmi}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                    Gewicht (kg)
                  </label>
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
                  <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                    Größe (cm)
                  </label>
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
                  <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                    Alter
                  </label>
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
          )}

          {/* Tab 4: Account & Profile */}
          {tab === "account" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-text-primary">Konto & öffentliches Profil</h2>
                  <p className="text-xs text-text-muted">
                    {user.email} · {supabaseEnabled ? "Supabase Cloud Sync" : "Lokaler Modus"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-text-secondary transition hover:border-danger/50 hover:text-danger"
                >
                  <LogOut className="h-3.5 w-3.5" /> Abmelden
                </button>
              </div>

              {/* Profile Picture Upload */}
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface-elevated/60 p-4">
                <UserAvatar name={displayName || user.displayName} avatarUrl={avatarUrl} size="lg" />
                <div className="space-y-2">
                  <p className="text-sm font-bold text-text-primary">Profilbild</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-accent-foreground hover:bg-accent-strong"
                    >
                      <Camera className="h-3.5 w-3.5" /> Bild wählen
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={async () => {
                          setAvatarUrl(null);
                          await updateProfile({ avatarUrl: null });
                          pushToast({ title: "Profilbild entfernt", type: "info" });
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-text-secondary hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Entfernen
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                    Anzeigename
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                    Benutzername (für Freundessuche)
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-text-muted">
                      @
                    </span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="dein_handle"
                      className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pr-3.5 pl-8 text-sm text-text-primary outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  Kurz-Bio (sichtbar für Freunde)
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="z. B. Push/Pull/Legs · Ziel: 100 kg Bankdrücken"
                  className="w-full rounded-xl border border-border bg-surface-elevated p-3 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end border-t border-border pt-4">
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
      )}
    </div>
  );
}
